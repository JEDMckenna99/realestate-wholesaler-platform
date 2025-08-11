#!/usr/bin/env python3
"""
Debug script to check image upload and association with listings
"""
import os
import sys
import django

# Setup Django
sys.path.append('/app' if os.path.exists('/app') else os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.core.settings')

django.setup()

from django.contrib.auth import get_user_model
from listings.models import Listing, ListingImage
from listings.serializers import ListingSerializer

User = get_user_model()

def debug_images():
    print("🔍 Debugging Image Upload and Display...")
    
    # Check total listings and images
    listings_count = Listing.objects.count()
    images_count = ListingImage.objects.count()
    approved_listings = Listing.objects.filter(status='approved').count()
    
    print(f"📊 Database Status:")
    print(f"   Total Listings: {listings_count}")
    print(f"   Approved Listings: {approved_listings}")
    print(f"   Total Images: {images_count}")
    
    # Check recent listings with images
    print(f"\n📋 Recent Listings with Images:")
    recent_listings = Listing.objects.filter(status='approved').prefetch_related('images').order_by('-created_at')[:5]
    
    for listing in recent_listings:
        images = listing.images.all()
        print(f"   📄 '{listing.title}' (ID: {listing.id})")
        print(f"      Status: {listing.status}")
        print(f"      Images: {images.count()}")
        
        for i, image in enumerate(images):
            print(f"         Image {i+1}: {image.image.url if image.image else 'No URL'}")
        
        if images.count() == 0:
            print(f"         ❌ No images found!")
        else:
            print(f"         ✅ {images.count()} image(s) found")
    
    # Test API serialization
    print(f"\n🔌 API Response Test:")
    if recent_listings.exists():
        test_listing = recent_listings.first()
        serializer = ListingSerializer(test_listing)
        data = serializer.data
        
        print(f"   Testing listing: '{test_listing.title}'")
        print(f"   Images in API response: {len(data.get('images', []))}")
        print(f"   Main image URL: {data.get('main_image')}")
        
        for i, img_data in enumerate(data.get('images', [])):
            print(f"      Image {i+1}: {img_data.get('image')}")
    
    # Check for any orphaned images
    orphaned_images = ListingImage.objects.filter(listing__isnull=True)
    print(f"\n🚨 Orphaned Images: {orphaned_images.count()}")
    
    # Check for pending listings with images (should not appear on homepage)
    pending_with_images = Listing.objects.filter(status='pending').prefetch_related('images')
    print(f"\n⏳ Pending Listings with Images: {pending_with_images.count()}")
    for listing in pending_with_images:
        print(f"   📄 '{listing.title}' - {listing.images.count()} images (won't show on homepage)")

if __name__ == '__main__':
    debug_images()
