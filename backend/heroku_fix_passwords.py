#!/usr/bin/env python
"""Fix user passwords on Heroku"""

import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User

def fix_heroku_passwords():
    print("=== FIXING HEROKU USER PASSWORDS ===")
    
    try:
        # Check if users exist, create if they don't
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@rei.com',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True
            }
        )
        if created:
            print("✅ Created admin user")
        admin.set_password('admin123')
        admin.save()
        print("✅ Admin password set to 'admin123'")
        
        # Create/update wholesaler
        wholesaler, created = User.objects.get_or_create(
            username='wholesaler',
            defaults={
                'email': 'wholesaler@rei.com',
                'role': 'wholesaler'
            }
        )
        if created:
            print("✅ Created wholesaler user")
        wholesaler.set_password('wholesale123')
        wholesaler.save()
        print("✅ Wholesaler password set to 'wholesale123'")
        
        # Create/update investor
        investor, created = User.objects.get_or_create(
            username='investor',
            defaults={
                'email': 'investor@rei.com',
                'role': 'investor'
            }
        )
        if created:
            print("✅ Created investor user")
        investor.set_password('invest123')
        investor.save()
        print("✅ Investor password set to 'invest123'")
        
        # Verify all users
        print("\n=== HEROKU USER VERIFICATION ===")
        for user in User.objects.all():
            print(f"  - {user.username} - {user.role} - Active: {user.is_active} - Email: {user.email}")
            
        print("\n=== HEROKU PASSWORD RESET COMPLETED ===")
        print("Test credentials for Heroku:")
        print("  - admin / admin123")
        print("  - wholesaler / wholesale123") 
        print("  - investor / invest123")
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == '__main__':
    fix_heroku_passwords()
