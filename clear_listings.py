#!/usr/bin/env python
"""
Script to clear existing listings from the database.
Run this to start with a clean slate for testing.
"""

import os
import sys
import django

# Add the backend directory to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from listings.models import Listing, ListingImage, Interest

def clear_all_listings():
    """Clear all listings, images, and interests from the database."""
    print("Clearing all listings data...")
    
    # Delete all interests first (foreign key dependency)
    interest_count = Interest.objects.count()
    Interest.objects.all().delete()
    print(f"Deleted {interest_count} interests")
    
    # Delete all listing images
    image_count = ListingImage.objects.count()
    ListingImage.objects.all().delete()
    print(f"Deleted {image_count} listing images")
    
    # Delete all listings
    listing_count = Listing.objects.count()
    Listing.objects.all().delete()
    print(f"Deleted {listing_count} listings")
    
    print("All listings data cleared successfully!")
    print("You can now test the complete workflow from scratch.")

if __name__ == '__main__':
    clear_all_listings()
