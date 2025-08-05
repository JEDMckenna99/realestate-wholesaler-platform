from rest_framework import serializers
from .models import Listing, ListingImage, Interest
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
            'title', 'description', 'price', 'property_type',
            'address', 'city', 'state', 'zip_code', 'area_code',
            'bedrooms', 'bathrooms', 'square_feet', 'lot_size', 'year_built',
            'garage_spaces', 'has_pool', 'has_basement', 'is_furnished',
            'estimated_repair_cost', 'arv', 'keywords'
        ]
    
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