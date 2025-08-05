from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'role', 'first_name', 'last_name', 'is_active', 'created_at']
    list_filter = ['role', 'is_active', 'created_at']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'company_name']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Role & Company Info', {
            'fields': ('role', 'company_name', 'phone_number', 'bio')
        }),
        ('Notification Preferences', {
            'fields': ('email_notifications', 'new_listings_notifications', 'price_drop_notifications')
        }),
        ('Search Preferences', {
            'fields': ('preferred_min_price', 'preferred_max_price', 'preferred_area_codes')
        }),
    )