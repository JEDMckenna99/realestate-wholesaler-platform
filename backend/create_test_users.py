#!/usr/bin/env python
"""
Script to create test users for the REI Central application
"""
import os
import sys
import django

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User

def create_test_users():
    """Create test users for different roles"""
    
    # Create admin user
    if not User.objects.filter(username='admin').exists():
        admin_user = User.objects.create_user(
            username='admin',
            email='admin@rei.com',
            password='admin123',
            first_name='Admin',
            last_name='User',
            role='admin',
            is_staff=True,
            is_superuser=True
        )
        print(f"✅ Created admin user: {admin_user.username}")
    else:
        print("ℹ️  Admin user already exists")
    
    # Create wholesaler user
    if not User.objects.filter(username='wholesaler').exists():
        wholesaler_user = User.objects.create_user(
            username='wholesaler',
            email='wholesaler@rei.com',
            password='wholesaler123',
            first_name='John',
            last_name='Wholesaler',
            role='wholesaler',
            company_name='REI Wholesale Co.',
            phone_number='555-0123'
        )
        print(f"✅ Created wholesaler user: {wholesaler_user.username}")
    else:
        print("ℹ️  Wholesaler user already exists")
    
    # Create investor user
    if not User.objects.filter(username='investor').exists():
        investor_user = User.objects.create_user(
            username='investor',
            email='investor@rei.com',
            password='investor123',
            first_name='Jane',
            last_name='Investor',
            role='investor',
            company_name='Smart Investments LLC',
            phone_number='555-0456',
            preferred_min_price=50000,
            preferred_max_price=500000
        )
        print(f"✅ Created investor user: {investor_user.username}")
    else:
        print("ℹ️  Investor user already exists")

    print("\n🎉 Test users setup complete!")
    print("\n📋 Login credentials:")
    print("Admin: username=admin, password=admin123")
    print("Wholesaler: username=wholesaler, password=wholesaler123") 
    print("Investor: username=investor, password=investor123")

if __name__ == '__main__':
    create_test_users()
