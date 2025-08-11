#!/usr/bin/env python3
"""
Debug script to test admin edit listing functionality
"""
import os
import sys
import django

# Add the backend directory to Python path
sys.path.append('/app' if os.path.exists('/app') else os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

django.setup()

from django.contrib.auth import get_user_model
from listings.models import Listing
from listings.views import ListingUpdateView
from django.test import RequestFactory
from rest_framework.test import force_authenticate

User = get_user_model()

def test_admin_edit_permissions():
    print("🔍 Testing Admin Edit Listing Permissions...")
    
    # Get admin user
    try:
        admin_user = User.objects.filter(is_admin=True).first()
        if not admin_user:
            admin_user = User.objects.filter(role='admin').first()
        
        if not admin_user:
            print("❌ No admin user found!")
            return
            
        print(f"✅ Found admin user: {admin_user.username} (role: {admin_user.role})")
        print(f"   is_admin: {admin_user.is_admin}")
        
    except Exception as e:
        print(f"❌ Error finding admin user: {e}")
        return
    
    # Get a test listing
    try:
        listing = Listing.objects.first()
        if not listing:
            print("❌ No listings found!")
            return
            
        print(f"✅ Found test listing: {listing.title} (ID: {listing.id})")
        print(f"   Owner: {listing.wholesaler.username}")
        
    except Exception as e:
        print(f"❌ Error finding listing: {e}")
        return
    
    # Test the view permissions
    try:
        factory = RequestFactory()
        request = factory.get(f'/api/listings/{listing.id}/update/')
        force_authenticate(request, user=admin_user)
        
        view = ListingUpdateView()
        view.request = request
        
        queryset = view.get_queryset()
        accessible_listings = queryset.filter(id=listing.id)
        
        if accessible_listings.exists():
            print(f"✅ Admin can access listing {listing.id} for editing")
        else:
            print(f"❌ Admin CANNOT access listing {listing.id} for editing")
            
        print(f"   Admin can access {queryset.count()} total listings")
        
    except Exception as e:
        print(f"❌ Error testing view permissions: {e}")
    
    # Test user role properties
    print(f"\n🔍 User Role Details:")
    print(f"   user.role: '{admin_user.role}'")
    print(f"   user.is_admin: {admin_user.is_admin}")
    print(f"   user.is_wholesaler: {admin_user.is_wholesaler}")
    print(f"   user.is_investor: {admin_user.is_investor}")

if __name__ == '__main__':
    test_admin_edit_permissions()
