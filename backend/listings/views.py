from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone
from .models import Listing, Interest, ListingImage, Deal, UserAnalytics
from subscriptions.models import Subscription, SubscriptionPlan, PaymentHistory
from django.db.models import Sum, F
from .serializers import (
    ListingSerializer, 
    ListingCreateUpdateSerializer,
    ListingApprovalSerializer,
    InterestSerializer,
    ListingSearchSerializer,
    ListingImageSerializer,
    DealSerializer,
    DealCreateSerializer,
    UserAnalyticsSerializer
)
from notifications.utils import send_listing_approval_notification, send_interest_notification

class ListingListView(generics.ListAPIView):
    serializer_class = ListingSerializer
    permission_classes = [permissions.AllowAny]  # Public listings
    
    def get_queryset(self):
        queryset = Listing.objects.filter(status='approved')
        print(f"[DEBUG] Approved listings count: {queryset.count()}")  # Debug log
        print(f"[DEBUG] All listings count: {Listing.objects.all().count()}")  # Debug log
        print(f"[DEBUG] Pending listings count: {Listing.objects.filter(status='pending').count()}")  # Debug log
        
        # Apply search filters
        keyword = self.request.query_params.get('keyword', '')
        area_code = self.request.query_params.get('area_code', '')
        zip_code = self.request.query_params.get('zip_code', '')
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        property_type = self.request.query_params.get('property_type', '')
        min_bedrooms = self.request.query_params.get('min_bedrooms')
        max_bedrooms = self.request.query_params.get('max_bedrooms')
        min_bathrooms = self.request.query_params.get('min_bathrooms')
        max_bathrooms = self.request.query_params.get('max_bathrooms')
        min_square_feet = self.request.query_params.get('min_square_feet')
        max_square_feet = self.request.query_params.get('max_square_feet')
        has_pool = self.request.query_params.get('has_pool')
        has_basement = self.request.query_params.get('has_basement')
        
        if keyword:
            queryset = queryset.filter(
                Q(title__icontains=keyword) |
                Q(description__icontains=keyword) |
                Q(keywords__icontains=keyword) |
                Q(address__icontains=keyword) |
                Q(city__icontains=keyword)
            )
        
        if area_code:
            queryset = queryset.filter(area_code__icontains=area_code)
        
        if zip_code:
            queryset = queryset.filter(zip_code__icontains=zip_code)
        
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        
        if max_price:
            queryset = queryset.filter(price__lte=max_price)
        
        if property_type:
            queryset = queryset.filter(property_type=property_type)
        
        if min_bedrooms:
            queryset = queryset.filter(bedrooms__gte=min_bedrooms)
        
        if max_bedrooms:
            queryset = queryset.filter(bedrooms__lte=max_bedrooms)
        
        if min_bathrooms:
            queryset = queryset.filter(bathrooms__gte=min_bathrooms)
        
        if max_bathrooms:
            queryset = queryset.filter(bathrooms__lte=max_bathrooms)
        
        if min_square_feet:
            queryset = queryset.filter(square_feet__gte=min_square_feet)
        
        if max_square_feet:
            queryset = queryset.filter(square_feet__lte=max_square_feet)
        
        if has_pool is not None:
            queryset = queryset.filter(has_pool=has_pool.lower() == 'true')
        
        if has_basement is not None:
            queryset = queryset.filter(has_basement=has_basement.lower() == 'true')
        
        return queryset.select_related('wholesaler').prefetch_related('images')

class ListingDetailView(generics.RetrieveAPIView):
    serializer_class = ListingSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        return Listing.objects.filter(status='approved').select_related('wholesaler').prefetch_related('images')

class ListingCreateView(generics.CreateAPIView):
    serializer_class = ListingCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        # Only wholesalers and admins can create listings
        if not (self.request.user.is_wholesaler or self.request.user.is_admin):
            raise permissions.PermissionDenied("Only wholesalers and admins can create listings")
        
        # For admins creating listings, we need to set a wholesaler
        # For now, we'll set the admin as the wholesaler, but you might want to
        # add a field to let admins choose which wholesaler to assign
        serializer.save(wholesaler=self.request.user)

class ListingUpdateView(generics.UpdateAPIView):
    serializer_class = ListingCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Listing.objects.all()
        elif user.is_wholesaler:
            return Listing.objects.filter(wholesaler=user)
        else:
            return Listing.objects.none()

class ListingDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Listing.objects.all()
        elif user.is_wholesaler:
            return Listing.objects.filter(wholesaler=user)
        else:
            return Listing.objects.none()

class MyListingsView(generics.ListAPIView):
    serializer_class = ListingSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.is_wholesaler:
            return Listing.objects.filter(wholesaler=self.request.user)
        return Listing.objects.none()

class PendingListingsView(generics.ListAPIView):
    serializer_class = ListingSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.is_admin:
            return Listing.objects.filter(status='pending')
        return Listing.objects.none()

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def approve_listing(request, pk):
    if not request.user.is_admin:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        listing = Listing.objects.get(pk=pk)
    except Listing.DoesNotExist:
        return Response({'error': 'Listing not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = ListingApprovalSerializer(listing, data=request.data, partial=True)
    if serializer.is_valid():
        # Only set approved_at if the listing is being approved, not rejected
        if request.data.get('status') == 'approved':
            listing = serializer.save(approved_by=request.user, approved_at=timezone.now())
        else:
            listing = serializer.save(approved_by=request.user)
        
        # Send notification to wholesaler
        send_listing_approval_notification(listing)
        
        return Response(ListingSerializer(listing).data)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class InterestCreateView(generics.CreateAPIView):
    serializer_class = InterestSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        if not self.request.user.is_investor:
            raise permissions.PermissionDenied("Only investors can express interest")
        
        interest = serializer.save()
        
        # Send notification to wholesaler and admin
        send_interest_notification(interest)

class InterestListView(generics.ListAPIView):
    serializer_class = InterestSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Interest.objects.all()
        elif user.is_wholesaler:
            return Interest.objects.filter(listing__wholesaler=user)
        elif user.is_investor:
            return Interest.objects.filter(investor=user)
        return Interest.objects.none()

class ListingImageUploadView(generics.CreateAPIView):
    serializer_class = ListingImageSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        listing_id = self.request.data.get('listing')
        try:
            listing = Listing.objects.get(pk=listing_id)
            if not (self.request.user.is_admin or listing.wholesaler == self.request.user):
                raise permissions.PermissionDenied("You can only upload images to your own listings")
            serializer.save(listing=listing)
        except Listing.DoesNotExist:
            from rest_framework import serializers
            raise serializers.ValidationError("Listing not found")

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def search_filters(request):
    """Return available filter options for search"""
    from django.db import models
    
    property_types = [{'value': choice[0], 'label': choice[1]} for choice in Listing.PROPERTY_TYPE_CHOICES]
    
    # Get price range from existing listings
    approved_listings = Listing.objects.filter(status='approved')
    min_price = approved_listings.aggregate(min_price=models.Min('price'))['min_price'] or 0
    max_price = approved_listings.aggregate(max_price=models.Max('price'))['max_price'] or 1000000
    
    return Response({
        'property_types': property_types,
        'price_range': {
            'min': min_price,
            'max': max_price
        }
    })

# Deal Views
class DealListView(generics.ListAPIView):
    serializer_class = DealSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Deal.objects.all()
        elif user.is_wholesaler:
            return Deal.objects.filter(wholesaler=user)
        elif user.is_investor:
            return Deal.objects.filter(investor=user)
        return Deal.objects.none()

class DealCreateView(generics.CreateAPIView):
    serializer_class = DealCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        if not (self.request.user.is_admin or self.request.user.is_wholesaler):
            raise permissions.PermissionDenied("Only admins and wholesalers can create deals")
        serializer.save()

class DealDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = DealSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Deal.objects.all()
        elif user.is_wholesaler:
            return Deal.objects.filter(wholesaler=user)
        elif user.is_investor:
            return Deal.objects.filter(investor=user)
        return Deal.objects.none()

# Analytics Views
class UserAnalyticsView(generics.RetrieveAPIView):
    serializer_class = UserAnalyticsSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        analytics, created = UserAnalytics.objects.get_or_create(user=self.request.user)
        return analytics

class AdminAnalyticsView(generics.ListAPIView):
    serializer_class = UserAnalyticsSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        if not self.request.user.is_admin:
            raise permissions.PermissionDenied("Admin access required")
        return UserAnalytics.objects.all()

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics for the current user"""
    user = request.user
    
    if user.is_admin:
        # Admin dashboard stats
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        total_users = User.objects.count()
        total_wholesalers = User.objects.filter(role='wholesaler').count()
        total_investors = User.objects.filter(role='investor').count()
        pending_listings = Listing.objects.filter(status='pending').count()
        approved_listings = Listing.objects.filter(status='approved').count()
        total_interests = Interest.objects.count()
        total_deals = Deal.objects.count()
        
        # Subscription metrics
        active_statuses = ['active', 'trialing']
        active_subscriptions = Subscription.objects.filter(status__in=active_statuses).count()

        monthly_sum = Subscription.objects.filter(
            status__in=active_statuses,
            plan__billing_period='monthly'
        ).aggregate(total=Sum(F('plan__price')))['total'] or 0

        yearly_sum = Subscription.objects.filter(
            status__in=active_statuses,
            plan__billing_period='yearly'
        ).aggregate(total=Sum(F('plan__price')))['total'] or 0

        monthly_recurring_revenue = float(monthly_sum) + (float(yearly_sum) / 12.0 if yearly_sum else 0.0)

        total_revenue = float(
            PaymentHistory.objects.filter(status='succeeded').aggregate(total=Sum('amount'))['total'] or 0
        )

        stats = {
            'total_users': total_users,
            'total_wholesalers': total_wholesalers,
            'total_investors': total_investors,
            'pending_listings': pending_listings,
            'approved_listings': approved_listings,
            'total_interests': total_interests,
            'total_deals': total_deals,
            'active_subscriptions': active_subscriptions,
            'monthly_recurring_revenue': round(monthly_recurring_revenue, 2),
            'total_revenue': round(total_revenue, 2),
        }
    
    elif user.is_wholesaler:
        # Wholesaler dashboard stats
        my_listings = Listing.objects.filter(wholesaler=user)
        pending_listings = my_listings.filter(status='pending').count()
        approved_listings = my_listings.filter(status='approved').count()
        rejected_listings = my_listings.filter(status='rejected').count()
        sold_listings = my_listings.filter(status='sold').count()
        total_interests = Interest.objects.filter(listing__wholesaler=user).count()
        my_deals = Deal.objects.filter(wholesaler=user)
        total_revenue = sum(deal.wholesaler_fee for deal in my_deals.filter(status='closed'))
        
        stats = {
            'pending_listings': pending_listings,
            'approved_listings': approved_listings,
            'rejected_listings': rejected_listings,
            'sold_listings': sold_listings,
            'total_interests': total_interests,
            'total_deals': my_deals.count(),
            'total_revenue': total_revenue
        }
    
    elif user.is_investor:
        # Investor dashboard stats
        my_interests = Interest.objects.filter(investor=user)
        total_interests = my_interests.count()
        contacted_interests = my_interests.filter(is_contacted=True).count()
        my_deals = Deal.objects.filter(investor=user)
        total_invested = sum(deal.total_investor_cost for deal in my_deals.filter(status='closed'))
        
        stats = {
            'total_interests': total_interests,
            'contacted_interests': contacted_interests,
            'pending_deals': my_deals.filter(status='pending').count(),
            'closed_deals': my_deals.filter(status='closed').count(),
            'total_invested': total_invested
        }
    
    else:
        stats = {}
    
    return Response(stats)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_interest_contacted(request, pk):
    """Mark an interest as contacted (for wholesalers)"""
    if not request.user.is_wholesaler:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        interest = Interest.objects.get(pk=pk, listing__wholesaler=request.user)
        interest.is_contacted = True
        interest.save()
        return Response({'success': True})
    except Interest.DoesNotExist:
        return Response({'error': 'Interest not found'}, status=status.HTTP_404_NOT_FOUND)