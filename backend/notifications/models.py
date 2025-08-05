from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class EmailNotification(models.Model):
    NOTIFICATION_TYPES = (
        ('listing_approved', 'Listing Approved'),
        ('listing_rejected', 'Listing Rejected'),
        ('new_interest', 'New Interest'),
        ('new_listing', 'New Listing Available'),
        ('price_drop', 'Price Drop Alert'),
    )
    
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)
    subject = models.CharField(max_length=200)
    message = models.TextField()
    html_message = models.TextField(blank=True)
    
    # Related objects
    listing_id = models.PositiveIntegerField(null=True, blank=True)
    interest_id = models.PositiveIntegerField(null=True, blank=True)
    
    # Status
    is_sent = models.BooleanField(default=False)
    sent_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_notification_type_display()} to {self.recipient.username}"

class NotificationPreference(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='notification_preferences')
    
    # Email preferences
    email_on_listing_approved = models.BooleanField(default=True)
    email_on_new_interest = models.BooleanField(default=True)
    email_on_new_listings = models.BooleanField(default=False)
    email_on_price_drops = models.BooleanField(default=False)
    
    # Search alert preferences
    alert_min_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    alert_max_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    alert_area_codes = models.CharField(max_length=500, blank=True)
    alert_property_types = models.CharField(max_length=200, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Notification preferences for {self.user.username}"