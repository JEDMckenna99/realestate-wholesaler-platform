import stripe
from django.conf import settings
from django.contrib.auth import get_user_model
from .models import Subscription, SubscriptionPlan, PaymentHistory
from django.utils import timezone
import logging

User = get_user_model()

logger = logging.getLogger(__name__)

# Initialize Stripe with the secret key
stripe.api_key = getattr(settings, 'STRIPE_SECRET_KEY', '')


class StripeService:
    """Service class for handling Stripe operations"""

    @staticmethod
    def create_customer(user):
        """Create a Stripe customer for a user"""
        try:
            customer = stripe.Customer.create(
                email=user.email,
                name=f"{user.first_name} {user.last_name}",
                metadata={
                    'user_id': user.id,
                    'username': user.username,
                }
            )
            return customer
        except stripe.error.StripeError as e:
            logger.error(f"Error creating Stripe customer: {e}")
            raise

    @staticmethod
    def create_subscription(user, price_id, customer_id=None):
        """Create a subscription for a user"""
        try:
            # Create customer if not provided
            if not customer_id:
                customer = StripeService.create_customer(user)
                customer_id = customer.id

            # Create the subscription
            subscription = stripe.Subscription.create(
                customer=customer_id,
                items=[{'price': price_id}],
                payment_behavior='default_incomplete',
                payment_settings={'save_default_payment_method': 'on_subscription'},
                expand=['latest_invoice.payment_intent'],
            )

            return subscription
        except stripe.error.StripeError as e:
            logger.error(f"Error creating subscription: {e}")
            raise

    @staticmethod
    def cancel_subscription(subscription_id, cancel_immediately=False):
        """Cancel a subscription"""
        try:
            if cancel_immediately:
                # Cancel immediately
                subscription = stripe.Subscription.cancel(subscription_id)
            else:
                # Cancel at period end
                subscription = stripe.Subscription.modify(
                    subscription_id,
                    cancel_at_period_end=True
                )
            return subscription
        except stripe.error.StripeError as e:
            logger.error(f"Error canceling subscription: {e}")
            raise

    @staticmethod
    def reactivate_subscription(subscription_id):
        """Reactivate a subscription that was set to cancel at period end"""
        try:
            subscription = stripe.Subscription.modify(
                subscription_id,
                cancel_at_period_end=False
            )
            return subscription
        except stripe.error.StripeError as e:
            logger.error(f"Error reactivating subscription: {e}")
            raise

    @staticmethod
    def update_subscription(subscription_id, new_price_id):
        """Update subscription to a new price/plan"""
        try:
            # Get current subscription
            subscription = stripe.Subscription.retrieve(subscription_id)
            
            # Update the subscription
            updated_subscription = stripe.Subscription.modify(
                subscription_id,
                items=[{
                    'id': subscription['items']['data'][0].id,
                    'price': new_price_id,
                }],
                proration_behavior='create_prorations',
            )
            return updated_subscription
        except stripe.error.StripeError as e:
            logger.error(f"Error updating subscription: {e}")
            raise

    @staticmethod
    def get_customer_portal_url(customer_id, return_url):
        """Create a customer portal session"""
        try:
            session = stripe.billing_portal.Session.create(
                customer=customer_id,
                return_url=return_url,
            )
            return session.url
        except stripe.error.StripeError as e:
            logger.error(f"Error creating customer portal: {e}")
            raise

    @staticmethod
    def create_checkout_session(user, price_id, success_url, cancel_url):
        """Create a Stripe Checkout session"""
        try:
            # Create or get customer
            customer = StripeService.create_customer(user)
            
            session = stripe.checkout.Session.create(
                customer=customer.id,
                payment_method_types=['card'],
                line_items=[{
                    'price': price_id,
                    'quantity': 1,
                }],
                mode='subscription',
                success_url=success_url,
                cancel_url=cancel_url,
                metadata={
                    'user_id': user.id,
                    'username': user.username,
                }
            )
            return session
        except stripe.error.StripeError as e:
            logger.error(f"Error creating checkout session: {e}")
            raise

    @staticmethod
    def handle_webhook_event(event):
        """Handle Stripe webhook events"""
        try:
            if event['type'] == 'checkout.session.completed':
                StripeService._handle_checkout_completed(event['data']['object'])
            
            elif event['type'] == 'customer.subscription.created':
                StripeService._handle_subscription_created(event['data']['object'])
            
            elif event['type'] == 'customer.subscription.updated':
                StripeService._handle_subscription_updated(event['data']['object'])
            
            elif event['type'] == 'customer.subscription.deleted':
                StripeService._handle_subscription_deleted(event['data']['object'])
            
            elif event['type'] == 'invoice.payment_succeeded':
                StripeService._handle_payment_succeeded(event['data']['object'])
            
            elif event['type'] == 'invoice.payment_failed':
                StripeService._handle_payment_failed(event['data']['object'])

        except Exception as e:
            logger.error(f"Error handling webhook event {event['type']}: {e}")
            raise

    @staticmethod
    def _handle_checkout_completed(session):
        """Handle successful checkout completion"""
        try:
            # Get the subscription from the session
            subscription_id = session.get('subscription')
            if subscription_id:
                stripe_subscription = stripe.Subscription.retrieve(subscription_id)
                StripeService._create_or_update_subscription(stripe_subscription)
        except Exception as e:
            logger.error(f"Error handling checkout completion: {e}")

    @staticmethod
    def _handle_subscription_created(stripe_subscription):
        """Handle subscription creation"""
        StripeService._create_or_update_subscription(stripe_subscription)

    @staticmethod
    def _handle_subscription_updated(stripe_subscription):
        """Handle subscription updates"""
        StripeService._create_or_update_subscription(stripe_subscription)

    @staticmethod
    def _handle_subscription_deleted(stripe_subscription):
        """Handle subscription deletion"""
        try:
            subscription = Subscription.objects.get(
                stripe_subscription_id=stripe_subscription['id']
            )
            subscription.status = 'canceled'
            subscription.save()
        except Subscription.DoesNotExist:
            logger.warning(f"Subscription not found: {stripe_subscription['id']}")

    @staticmethod
    def _create_or_update_subscription(stripe_subscription):
        """Create or update local subscription from Stripe data"""
        try:
            # Get customer and user
            customer = stripe.Customer.retrieve(stripe_subscription['customer'])
            user_id = customer.metadata.get('user_id')
            
            if not user_id:
                logger.error("No user_id in customer metadata")
                return
            
            user = User.objects.get(id=user_id)
            
            # Get the plan
            price_id = stripe_subscription['items']['data'][0]['price']['id']
            plan = SubscriptionPlan.objects.get(stripe_price_id=price_id)
            
            # Create or update subscription
            subscription, created = Subscription.objects.update_or_create(
                stripe_subscription_id=stripe_subscription['id'],
                defaults={
                    'user': user,
                    'plan': plan,
                    'stripe_customer_id': stripe_subscription['customer'],
                    'status': stripe_subscription['status'],
                    'current_period_start': timezone.datetime.fromtimestamp(
                        stripe_subscription['current_period_start'], 
                        tz=timezone.utc
                    ),
                    'current_period_end': timezone.datetime.fromtimestamp(
                        stripe_subscription['current_period_end'], 
                        tz=timezone.utc
                    ),
                    'cancel_at_period_end': stripe_subscription.get('cancel_at_period_end', False),
                }
            )
            
            if created:
                logger.info(f"Created subscription for user {user.username}")
            else:
                logger.info(f"Updated subscription for user {user.username}")
                
        except Exception as e:
            logger.error(f"Error creating/updating subscription: {e}")

    @staticmethod
    def _handle_payment_succeeded(invoice):
        """Handle successful payment"""
        try:
            subscription_id = invoice['subscription']
            if subscription_id:
                subscription = Subscription.objects.get(
                    stripe_subscription_id=subscription_id
                )
                
                # Create payment history record
                PaymentHistory.objects.create(
                    subscription=subscription,
                    stripe_payment_intent_id=invoice['payment_intent'],
                    amount=invoice['amount_paid'] / 100,  # Convert from cents
                    currency=invoice['currency'],
                    status='succeeded',
                    payment_date=timezone.datetime.fromtimestamp(
                        invoice['status_transitions']['paid_at'],
                        tz=timezone.utc
                    )
                )
        except Exception as e:
            logger.error(f"Error handling payment success: {e}")

    @staticmethod
    def _handle_payment_failed(invoice):
        """Handle failed payment"""
        try:
            subscription_id = invoice['subscription']
            if subscription_id:
                subscription = Subscription.objects.get(
                    stripe_subscription_id=subscription_id
                )
                
                # Create payment history record
                PaymentHistory.objects.create(
                    subscription=subscription,
                    stripe_payment_intent_id=invoice['payment_intent'],
                    amount=invoice['amount_due'] / 100,  # Convert from cents
                    currency=invoice['currency'],
                    status='failed',
                    payment_date=timezone.now()
                )
        except Exception as e:
            logger.error(f"Error handling payment failure: {e}")
