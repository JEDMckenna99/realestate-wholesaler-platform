#!/usr/bin/env python
"""Fix user passwords on Heroku - ensure investor password is correct"""

import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User

def fix_passwords():
    print("=== FIXING HEROKU USER PASSWORDS ===")
    
    try:
        # Check and fix admin
        admin = User.objects.get(username='admin')
        admin.set_password('admin123')
        admin.save()
        print("✅ Admin password set to 'admin123'")
        
        # Check and fix wholesaler
        wholesaler = User.objects.get(username='wholesaler')
        wholesaler.set_password('wholesale123')
        wholesaler.save()
        print("✅ Wholesaler password set to 'wholesale123'")
        
        # Check and fix investor - THIS WAS THE PROBLEM
        investor = User.objects.get(username='investor')
        investor.set_password('invest123')
        investor.save()
        print("✅ Investor password set to 'invest123'")
        
        # Verify all users
        print("\n=== USER VERIFICATION ===")
        for user in User.objects.all():
            print(f"  - Username: {user.username}")
            print(f"    Email: {user.email}")
            print(f"    Role: {user.role}")
            print(f"    Active: {user.is_active}")
            print()
            
        print("=== CORRECT LOGIN CREDENTIALS ===")
        print("Admin: admin / admin123")
        print("Wholesaler: wholesaler / wholesale123") 
        print("Investor: investor / invest123")
        print("\n✅ ALL PASSWORDS FIXED!")
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == '__main__':
    fix_passwords()
