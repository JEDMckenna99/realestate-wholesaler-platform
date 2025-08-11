from django.db import models
from django.contrib.auth import get_user_model
from PIL import Image
import os

User = get_user_model()

class Listing(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Needs Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('sold', 'Sold'),
        ('withdrawn', 'Withdrawn'),
    )
    
    PROPERTY_TYPE_CHOICES = (
        ('single_family', 'Single Family Home'),
        ('condo', 'Condominium'),
        ('townhouse', 'Townhouse'),
        ('multi_family', 'Multi-Family'),
        ('commercial', 'Commercial'),
        ('land', 'Land'),
        ('other', 'Other'),
    )
    
    # Basic Info
    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=12, decimal_places=2)
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Location
    address = models.CharField(max_length=300)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=50)
    zip_code = models.CharField(max_length=10)
    area_code = models.CharField(max_length=10, blank=True)
    
    # Property Details
    bedrooms = models.PositiveIntegerField(null=True, blank=True)
    bathrooms = models.DecimalField(max_digits=3, decimal_places=1, null=True, blank=True)
    square_feet = models.PositiveIntegerField(null=True, blank=True)
    lot_size = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, help_text="In acres")
    year_built = models.PositiveIntegerField(null=True, blank=True)
    
    # Additional Features
    garage_spaces = models.PositiveIntegerField(default=0)
    has_pool = models.BooleanField(default=False)
    has_basement = models.BooleanField(default=False)
    is_furnished = models.BooleanField(default=False)
    
    # Financial Info
    estimated_repair_cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    arv = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, help_text="After Repair Value")
    
    # Relationships
    wholesaler = models.ForeignKey(User, on_delete=models.CASCADE, related_name='listings')
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_listings')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    
    # SEO and Search
    keywords = models.CharField(max_length=500, blank=True, help_text="Comma-separated keywords")
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'created_at']),
            models.Index(fields=['zip_code']),
            models.Index(fields=['price']),
            models.Index(fields=['property_type']),
        ]
    
    def __str__(self):
        return f"{self.title} - ${self.price:,.2f}"
    
    @property
    def is_approved(self):
        return self.status == 'approved'
    
    @property
    def is_pending(self):
        return self.status == 'pending'
    
    @property
    def main_image(self):
        first_image = self.images.first()
        return first_image.image.url if first_image else None

def listing_image_upload_path(instance, filename):
    """Generate upload path for listing images"""
    import uuid
    from pathlib import Path
    
    # Generate a unique filename to avoid conflicts
    ext = Path(filename).suffix
    unique_filename = f"{uuid.uuid4()}{ext}"
    
    # For Cloudinary: just use the filename (folder is set in settings)
    # For local storage: use listings/listing_id/filename
    return f"listings/{instance.listing.id}/{unique_filename}"

class ListingImage(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to=listing_image_upload_path)
    caption = models.CharField(max_length=200, blank=True)
    is_primary = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['order', 'created_at']
    
    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        
        # Resize image if too large
        if self.image:
            img = Image.open(self.image.path)
            if img.height > 800 or img.width > 1200:
                output_size = (1200, 800)
                img.thumbnail(output_size)
                img.save(self.image.path)
    
    def __str__(self):
        return f"Image for {self.listing.title}"

class Interest(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name='interests')
    investor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='interests')
    message = models.TextField(blank=True)
    phone_number = models.CharField(max_length=20, blank=True)
    preferred_contact_method = models.CharField(
        max_length=20,
        choices=[('email', 'Email'), ('phone', 'Phone'), ('both', 'Both')],
        default='email'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    is_contacted = models.BooleanField(default=False)
    
    class Meta:
        unique_together = ['listing', 'investor']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.investor.username} interested in {self.listing.title}"

class Deal(models.Model):
    """Track completed deals/transactions"""
    DEAL_STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('closed', 'Closed'),
        ('cancelled', 'Cancelled'),
    )
    
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name='deals')
    investor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='investor_deals')
    wholesaler = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wholesaler_deals')
    
    # Financial details
    purchase_price = models.DecimalField(max_digits=12, decimal_places=2)
    wholesaler_fee = models.DecimalField(max_digits=10, decimal_places=2)
    closing_costs = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Deal info
    status = models.CharField(max_length=20, choices=DEAL_STATUS_CHOICES, default='pending')
    contract_date = models.DateField()
    closing_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Deal: {self.listing.title} - ${self.purchase_price:,.2f}"
    
    @property
    def total_investor_cost(self):
        return self.purchase_price + self.closing_costs
    
    @property
    def is_closed(self):
        return self.status == 'closed'

class UserAnalytics(models.Model):
    """Track user activity and engagement metrics"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='analytics')
    
    # Activity metrics
    last_login_date = models.DateTimeField(null=True, blank=True)
    total_logins = models.PositiveIntegerField(default=0)
    listings_created = models.PositiveIntegerField(default=0)
    interests_shown = models.PositiveIntegerField(default=0)
    deals_completed = models.PositiveIntegerField(default=0)
    
    # Financial metrics
    total_revenue = models.DecimalField(max_digits=15, decimal_places=2, default=0)  # For wholesalers
    total_invested = models.DecimalField(max_digits=15, decimal_places=2, default=0)  # For investors
    
    # Engagement
    profile_completeness = models.PositiveIntegerField(default=0)  # Percentage
    is_active = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Analytics for {self.user.username}"