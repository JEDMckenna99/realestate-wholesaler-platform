from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.utils.decorators import method_decorator
import stripe
from django.db.models import Sum
import json
import logging

from .models import SubscriptionPlan, Subscription, WebhookEvent, PaymentHistory
from .stripe_service import StripeService
from .serializers import SubscriptionPlanSerializer, SubscriptionSerializer

logger = logging.getLogger(__name__)

# Initialize Stripe
stripe.api_key = getattr(settings, 'STRIPE_SECRET_KEY', '')


@api_view(['GET'])
def subscription_plans(request):
    """Get all available subscription plans"""
    plans = SubscriptionPlan.objects.filter(is_active=True)
    serializer = SubscriptionPlanSerializer(plans, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_plan(request):
    """Create a new subscription plan (admin only). Also creates Stripe product/price."""
    if not request.user.is_admin:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    try:
        name = request.data.get('name')
        description = request.data.get('description', '')
        price = request.data.get('price')
        billing_period = request.data.get('billing_period', 'monthly')
        features = request.data.get('features', [])

        if not name or not price:
            return Response({'error': 'name and price are required'}, status=status.HTTP_400_BAD_REQUEST)

        # Create product and price in Stripe
        product = stripe.Product.create(name=name, description=description)
        stripe_price = stripe.Price.create(
            unit_amount=int(float(price) * 100),
            currency='usd',
            recurring={'interval': 'month' if billing_period == 'monthly' else 'year'},
            product=product.id,
        )

        plan = SubscriptionPlan.objects.create(
            name=name,
            description=description,
            price=price,
            billing_period=billing_period,
            stripe_price_id=stripe_price.id,
            stripe_product_id=product.id,
            features=features,
            is_active=True,
        )
        return Response(SubscriptionPlanSerializer(plan).data, status=status.HTTP_201_CREATED)
    except Exception as e:
        logger.error(f"Error creating plan: {e}")
        return Response({'error': 'Failed to create plan'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_plan(request, plan_id):
    """Update an existing plan (admin only). Optionally update Stripe product/price where applicable."""
    if not request.user.is_admin:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    try:
        plan = SubscriptionPlan.objects.get(id=plan_id)
        name = request.data.get('name')
        description = request.data.get('description')
        is_active = request.data.get('is_active')

        if name or description:
            try:
                stripe.Product.modify(plan.stripe_product_id, name=name or plan.name, description=description or plan.description)
            except Exception:
                pass

        if is_active is not None:
            plan.is_active = bool(is_active)
        if name:
            plan.name = name
        if description:
            plan.description = description
        plan.save()
        return Response(SubscriptionPlanSerializer(plan).data)
    except SubscriptionPlan.DoesNotExist:
        return Response({'error': 'Plan not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error updating plan: {e}")
        return Response({'error': 'Failed to update plan'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_subscription(request):
    """Get current user's subscription status"""
    try:
        subscription = Subscription.objects.get(user=request.user)
        serializer = SubscriptionSerializer(subscription)
        return Response(serializer.data)
    except Subscription.DoesNotExist:
        return Response({
            'subscription': None,
            'has_subscription': False,
            'message': 'No active subscription found'
        })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_checkout_session(request):
    """Create a Stripe Checkout session for subscription"""
    try:
        price_id = request.data.get('price_id')
        if not price_id:
            return Response(
                {'error': 'price_id is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user already has an active subscription
        try:
            existing_subscription = Subscription.objects.get(user=request.user)
            if existing_subscription.is_active:
                return Response(
                    {'error': 'User already has an active subscription'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        except Subscription.DoesNotExist:
            pass

        # Create checkout session
        success_url = f"{settings.FRONTEND_URL}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{settings.FRONTEND_URL}/subscription/canceled"

        session = StripeService.create_checkout_session(
            user=request.user,
            price_id=price_id,
            success_url=success_url,
            cancel_url=cancel_url
        )

        return Response({
            'checkout_url': session.url,
            'session_id': session.id
        })

    except Exception as e:
        logger.error(f"Error creating checkout session: {e}")
        return Response(
            {'error': 'Failed to create checkout session'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_subscription(request):
    """Cancel user's subscription"""
    try:
        subscription = Subscription.objects.get(user=request.user)
        cancel_immediately = request.data.get('cancel_immediately', False)

        # Cancel in Stripe
        StripeService.cancel_subscription(
            subscription.stripe_subscription_id, 
            cancel_immediately
        )

        # Update local subscription
        if cancel_immediately:
            subscription.status = 'canceled'
        else:
            subscription.cancel_at_period_end = True
        subscription.save()

        serializer = SubscriptionSerializer(subscription)
        return Response(serializer.data)

    except Subscription.DoesNotExist:
        return Response(
            {'error': 'No subscription found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        logger.error(f"Error canceling subscription: {e}")
        return Response(
            {'error': 'Failed to cancel subscription'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reactivate_subscription(request):
    """Reactivate a subscription that was set to cancel at period end"""
    try:
        subscription = Subscription.objects.get(user=request.user)
        
        if not subscription.cancel_at_period_end:
            return Response(
                {'error': 'Subscription is not set to cancel'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Reactivate in Stripe
        StripeService.reactivate_subscription(subscription.stripe_subscription_id)

        # Update local subscription
        subscription.cancel_at_period_end = False
        subscription.save()

        serializer = SubscriptionSerializer(subscription)
        return Response(serializer.data)

    except Subscription.DoesNotExist:
        return Response(
            {'error': 'No subscription found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        logger.error(f"Error reactivating subscription: {e}")
        return Response(
            {'error': 'Failed to reactivate subscription'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_customer_portal_session(request):
    """Create a Stripe Customer Portal session"""
    try:
        subscription = Subscription.objects.get(user=request.user)
        return_url = f"{settings.FRONTEND_URL}/subscription"

        portal_url = StripeService.get_customer_portal_url(
            subscription.stripe_customer_id, 
            return_url
        )

        return Response({'portal_url': portal_url})

    except Subscription.DoesNotExist:
        return Response(
            {'error': 'No subscription found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        logger.error(f"Error creating customer portal: {e}")
        return Response(
            {'error': 'Failed to create customer portal session'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def subscription_status(request):
    """Get detailed subscription status for the current user"""
    try:
        subscription = Subscription.objects.get(user=request.user)
        
        # Get recent payments
        recent_payments = subscription.payments.all()[:5]
        
        return Response({
            'subscription': SubscriptionSerializer(subscription).data,
            'is_active': subscription.is_active,
            'is_expired': subscription.is_expired,
            'days_until_renewal': subscription.days_until_renewal,
            'recent_payments': [
                {
                    'amount': payment.amount,
                    'currency': payment.currency,
                    'status': payment.status,
                    'date': payment.payment_date
                }
                for payment in recent_payments
            ]
        })

    except Subscription.DoesNotExist:
        return Response({
            'subscription': None,
            'is_active': False,
            'is_expired': False,
            'days_until_renewal': 0,
            'recent_payments': []
        })


@csrf_exempt
@require_POST
def stripe_webhook(request):
    """Handle Stripe webhook events"""
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
    endpoint_secret = getattr(settings, 'STRIPE_WEBHOOK_SECRET', '')

    try:
        # Verify webhook signature
        event = stripe.Webhook.construct_event(
            payload, sig_header, endpoint_secret
        )
    except ValueError:
        logger.error("Invalid payload in webhook")
        return HttpResponse(status=400)
    except stripe.error.SignatureVerificationError:
        logger.error("Invalid signature in webhook")
        return HttpResponse(status=400)

    try:
        # Store webhook event for debugging
        webhook_event, created = WebhookEvent.objects.get_or_create(
            stripe_event_id=event['id'],
            defaults={
                'event_type': event['type'],
                'data': event,
            }
        )

        if not created:
            # Event already processed
            return HttpResponse(status=200)

        # Handle the event
        StripeService.handle_webhook_event(event)
        
        # Mark as processed
        webhook_event.processed = True
        webhook_event.save()

        logger.info(f"Successfully processed webhook event: {event['type']}")
        return HttpResponse(status=200)

    except Exception as e:
        logger.error(f"Error processing webhook: {e}")
        return HttpResponse(status=500)


@api_view(['GET'])
def stripe_config(request):
    """Get Stripe publishable key for frontend"""
    return Response({
        'publishable_key': getattr(settings, 'STRIPE_PUBLISHABLE_KEY', '')
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_subscription_stats(request):
    """Accurate subscription metrics for admin dashboard Subscription tab."""
    if not request.user.is_admin:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    try:
        active_statuses = ['active', 'trialing']
        active_subscriptions = Subscription.objects.filter(status__in=active_statuses).count()

        monthly_sum = Subscription.objects.filter(status__in=active_statuses, plan__billing_period='monthly').aggregate(total=Sum('plan__price'))['total'] or 0
        yearly_sum = Subscription.objects.filter(status__in=active_statuses, plan__billing_period='yearly').aggregate(total=Sum('plan__price'))['total'] or 0
        mrr = float(monthly_sum) + (float(yearly_sum) / 12.0 if yearly_sum else 0.0)

        total_revenue = float(PaymentHistory.objects.filter(status='succeeded').aggregate(total=Sum('amount'))['total'] or 0)

        return Response({
            'active_subscriptions': active_subscriptions,
            'monthly_recurring_revenue': round(mrr, 2),
            'total_revenue': round(total_revenue, 2),
        })
    except Exception as e:
        logger.error(f"Error computing admin subscription stats: {e}")
        return Response({'error': 'Failed to compute stats'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
