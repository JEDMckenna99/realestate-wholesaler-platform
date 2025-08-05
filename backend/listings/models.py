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

class ListingImage(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='listings/')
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