from django.contrib import admin
from .models import EmailNotification, NotificationPreference

@admin.register(EmailNotification)
class EmailNotificationAdmin(admin.ModelAdmin):
    list_display = [
        'recipient', 'notification_type', 'subject', 'is_sent', 
        'sent_at', 'created_at'
    ]
    list_filter = ['notification_type', 'is_sent', 'created_at']
    search_fields = ['recipient__username', 'subject', 'message']
    readonly_fields = ['created_at', 'sent_at']
    
    fieldsets = (
        ('Notification Details', {
            'fields': ('recipient', 'notification_type', 'subject', 'message', 'html_message')
        }),
        ('Related Objects', {
            'fields': ('listing_id', 'interest_id')
        }),
        ('Status', {
            'fields': ('is_sent', 'sent_at', 'error_message')
        }),
        ('Timestamps', {
            'fields': ('created_at',)
        })
    )

@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    list_display = [
        'user', 'email_on_listing_approved', 'email_on_new_interest',
        'email_on_new_listings', 'email_on_price_drops'
    ]
    list_filter = [
        'email_on_listing_approved', 'email_on_new_interest',
        'email_on_new_listings', 'email_on_price_drops'
    ]
    search_fields = ['user__username', 'user__email']