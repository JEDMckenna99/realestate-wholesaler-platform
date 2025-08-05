from rest_framework import serializers
from .models import NotificationPreference, EmailNotification

class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            'email_on_listing_approved', 'email_on_new_interest',
            'email_on_new_listings', 'email_on_price_drops',
            'alert_min_price', 'alert_max_price', 'alert_area_codes',
            'alert_property_types'
        ]

class EmailNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmailNotification
        fields = [
            'id', 'notification_type', 'subject', 'message',
            'is_sent', 'sent_at', 'created_at'
        ]
        read_only_fields = ['id', 'is_sent', 'sent_at', 'created_at']