from django.contrib import admin
from .models import Listing, ListingImage, Interest

class ListingImageInline(admin.TabularInline):
    model = ListingImage
    extra = 1
    fields = ['image', 'caption', 'is_primary', 'order']

@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'price', 'property_type', 'status', 'wholesaler', 
        'city', 'state', 'created_at', 'approved_at'
    ]
    list_filter = ['status', 'property_type', 'created_at', 'state']
    search_fields = ['title', 'address', 'city', 'zip_code', 'wholesaler__username']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [ListingImageInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'price', 'property_type', 'status', 'wholesaler')
        }),
        ('Location', {
            'fields': ('address', 'city', 'state', 'zip_code', 'area_code')
        }),
        ('Property Details', {
            'fields': ('bedrooms', 'bathrooms', 'square_feet', 'lot_size', 'year_built')
        }),
        ('Features', {
            'fields': ('garage_spaces', 'has_pool', 'has_basement', 'is_furnished')
        }),
        ('Financial Information', {
            'fields': ('estimated_repair_cost', 'arv')
        }),
        ('SEO & Search', {
            'fields': ('keywords',)
        }),
        ('Approval', {
            'fields': ('approved_by', 'approved_at')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )
    
    actions = ['approve_listings', 'reject_listings']
    
    def approve_listings(self, request, queryset):
        queryset.update(status='approved', approved_by=request.user)
        self.message_user(request, f"{queryset.count()} listings approved.")
    approve_listings.short_description = "Approve selected listings"
    
    def reject_listings(self, request, queryset):
        queryset.update(status='rejected', approved_by=request.user)
        self.message_user(request, f"{queryset.count()} listings rejected.")
    reject_listings.short_description = "Reject selected listings"

@admin.register(ListingImage)
class ListingImageAdmin(admin.ModelAdmin):
    list_display = ['listing', 'caption', 'is_primary', 'order', 'created_at']
    list_filter = ['is_primary', 'created_at']
    search_fields = ['listing__title', 'caption']

@admin.register(Interest)
class InterestAdmin(admin.ModelAdmin):
    list_display = [
        'listing', 'investor', 'preferred_contact_method', 
        'is_contacted', 'created_at'
    ]
    list_filter = ['preferred_contact_method', 'is_contacted', 'created_at']
    search_fields = ['listing__title', 'investor__username', 'message']
    readonly_fields = ['created_at']