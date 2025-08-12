from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    USER_ROLES = (
        ('admin', 'Admin'),
        ('wholesaler', 'Wholesaler'),
        ('investor', 'Investor'),
    )
    
    role = models.CharField(max_length=20, choices=USER_ROLES, default='investor')
    phone_number = models.CharField(max_length=20, blank=True)
    company_name = models.CharField(max_length=100, blank=True)
    bio = models.TextField(blank=True)
    # is_verified = models.BooleanField(default=False, help_text="Whether the user has been verified by an admin")  # Temporarily disabled
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Notification preferences
    email_notifications = models.BooleanField(default=True)
    new_listings_notifications = models.BooleanField(default=False)
    price_drop_notifications = models.BooleanField(default=False)
    
    # Search preferences for investors
    preferred_min_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    preferred_max_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    preferred_area_codes = models.CharField(max_length=500, blank=True, help_text="Comma-separated area codes")
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    @property
    def is_admin(self):
        return self.role == 'admin'
    
    @property
    def is_wholesaler(self):
        return self.role == 'wholesaler'
    
    @property
    def is_investor(self):
        return self.role == 'investor'