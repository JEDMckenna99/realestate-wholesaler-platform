from rest_framework import serializers
from .models import Listing, ListingImage, Interest, Deal, UserAnalytics
from users.serializers import UserSerializer

class ListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ['id', 'image', 'caption', 'is_primary', 'order']

class ListingSerializer(serializers.ModelSerializer):
    images = ListingImageSerializer(many=True, read_only=True)
    wholesaler = UserSerializer(read_only=True)
    main_image = serializers.ReadOnlyField()
    interest_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Listing
        fields = [
            'id', 'title', 'description', 'price', 'property_type', 'status',
            'address', 'city', 'state', 'zip_code', 'area_code',
            'bedrooms', 'bathrooms', 'square_feet', 'lot_size', 'year_built',
            'garage_spaces', 'has_pool', 'has_basement', 'is_furnished',
            'estimated_repair_cost', 'arv', 'keywords',
            'wholesaler', 'images', 'main_image', 'interest_count',
            'created_at', 'updated_at', 'approved_at'
        ]
        read_only_fields = ['id', 'wholesaler', 'created_at', 'updated_at', 'approved_at']
    
    def get_interest_count(self, obj):
        return obj.interests.count()

class ListingCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Listing
        fields = [
            'id', 'title', 'description', 'price', 'property_type',
            'address', 'city', 'state', 'zip_code', 'area_code',
            'bedrooms', 'bathrooms', 'square_feet', 'lot_size', 'year_built',
            'garage_spaces', 'has_pool', 'has_basement', 'is_furnished',
            'estimated_repair_cost', 'arv', 'keywords'
        ]
        read_only_fields = ['id']
    
    def create(self, validated_data):
        validated_data['wholesaler'] = self.context['request'].user
        return super().create(validated_data)

class ListingApprovalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Listing
        fields = ['status']
    
    def validate_status(self, value):
        if value not in ['approved', 'rejected']:
            raise serializers.ValidationError("Status must be 'approved' or 'rejected'")
        return value

class InterestSerializer(serializers.ModelSerializer):
    investor = UserSerializer(read_only=True)
    listing_title = serializers.CharField(source='listing.title', read_only=True)
    
    class Meta:
        model = Interest
        fields = [
            'id', 'listing', 'investor', 'listing_title', 'message', 
            'phone_number', 'preferred_contact_method', 'created_at', 'is_contacted'
        ]
        read_only_fields = ['id', 'investor', 'created_at']
    
    def create(self, validated_data):
        validated_data['investor'] = self.context['request'].user
        return super().create(validated_data)

class ListingSearchSerializer(serializers.Serializer):
    keyword = serializers.CharField(required=False, allow_blank=True)
    area_code = serializers.CharField(required=False, allow_blank=True)
    zip_code = serializers.CharField(required=False, allow_blank=True)
    min_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    max_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    property_type = serializers.CharField(required=False, allow_blank=True)
    min_bedrooms = serializers.IntegerField(required=False)
    max_bedrooms = serializers.IntegerField(required=False)
    min_bathrooms = serializers.DecimalField(max_digits=3, decimal_places=1, required=False)
    max_bathrooms = serializers.DecimalField(max_digits=3, decimal_places=1, required=False)
    min_square_feet = serializers.IntegerField(required=False)
    max_square_feet = serializers.IntegerField(required=False)
    has_pool = serializers.BooleanField(required=False)
    has_basement = serializers.BooleanField(required=False)

class DealSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(source='listing.title', read_only=True)
    listing_address = serializers.CharField(source='listing.address', read_only=True)
    investor_name = serializers.CharField(source='investor.get_full_name', read_only=True)
    wholesaler_name = serializers.CharField(source='wholesaler.get_full_name', read_only=True)
    total_investor_cost = serializers.ReadOnlyField()
    
    class Meta:
        model = Deal
        fields = [
            'id', 'listing', 'listing_title', 'listing_address', 'investor', 'investor_name',
            'wholesaler', 'wholesaler_name', 'purchase_price', 'wholesaler_fee', 
            'closing_costs', 'total_investor_cost', 'status', 'contract_date', 
            'closing_date', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

class DealCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Deal
        fields = [
            'listing', 'investor', 'purchase_price', 'wholesaler_fee', 
            'closing_costs', 'contract_date', 'closing_date', 'notes'
        ]
    
    def create(self, validated_data):
        # Set wholesaler from the listing
        validated_data['wholesaler'] = validated_data['listing'].wholesaler
        return super().create(validated_data)

class UserAnalyticsSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_role = serializers.CharField(source='user.get_role_display', read_only=True)
    
    class Meta:
        model = UserAnalytics
        fields = [
            'id', 'user', 'user_name', 'user_role', 'last_login_date', 'total_logins',
            'listings_created', 'interests_shown', 'deals_completed', 'total_revenue',
            'total_invested', 'profile_completeness', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']