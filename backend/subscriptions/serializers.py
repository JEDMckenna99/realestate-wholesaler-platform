from rest_framework import serializers
from .models import SubscriptionPlan, Subscription, PaymentHistory


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = [
            'id', 'name', 'description', 'price', 'billing_period',
            'stripe_price_id', 'features', 'is_active'
        ]


class SubscriptionSerializer(serializers.ModelSerializer):
    plan = SubscriptionPlanSerializer(read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.SerializerMethodField()
    is_active = serializers.ReadOnlyField()
    is_expired = serializers.ReadOnlyField()
    days_until_renewal = serializers.ReadOnlyField()

    class Meta:
        model = Subscription
        fields = [
            'id', 'plan', 'user_email', 'user_name', 'status',
            'current_period_start', 'current_period_end', 'trial_end',
            'cancel_at_period_end', 'is_active', 'is_expired',
            'days_until_renewal', 'created_at', 'updated_at'
        ]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip()


class PaymentHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentHistory
        fields = [
            'id', 'amount', 'currency', 'status', 'payment_date', 'created_at'
        ]
