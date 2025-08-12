from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm', 
            'first_name', 'last_name', 'role', 'phone_number', 
            'company_name', 'bio', 'is_active'
        ]
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class UserSerializer(serializers.ModelSerializer):
    # Subscription rollup fields for admin views and user management
    subscription_status = serializers.SerializerMethodField()
    subscription_active = serializers.SerializerMethodField()
    subscription_renews_on = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 
            'role', 'phone_number', 'company_name', 'bio', 'is_active', 'is_verified',
            'email_notifications', 'new_listings_notifications', 
            'price_drop_notifications', 'preferred_min_price', 
            'preferred_max_price', 'preferred_area_codes',
            # Subscription rollup fields
            'subscription_status', 'subscription_active', 'subscription_renews_on',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_subscription_status(self, obj):
        subscription = getattr(obj, 'subscription', None)
        return getattr(subscription, 'status', None) if subscription else None

    def get_subscription_active(self, obj):
        subscription = getattr(obj, 'subscription', None)
        return bool(getattr(subscription, 'is_active', False)) if subscription else False

    def get_subscription_renews_on(self, obj):
        subscription = getattr(obj, 'subscription', None)
        period_end = getattr(subscription, 'current_period_end', None) if subscription else None
        return period_end

class UserProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'first_name', 'last_name', 'phone_number', 'company_name', 
            'bio', 'email_notifications', 'new_listings_notifications', 
            'price_drop_notifications', 'preferred_min_price', 
            'preferred_max_price', 'preferred_area_codes'
        ]

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError('Invalid credentials')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include username and password')