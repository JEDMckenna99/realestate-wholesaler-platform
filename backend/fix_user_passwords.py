#!/usr/bin/env python
"""Fix test user passwords"""

import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User

def fix_user_passwords():
    print("=== FIXING USER PASSWORDS ===")
    
    try:
        # Reset wholesaler password
        wholesaler = User.objects.get(username='wholesaler')
        wholesaler.set_password('wholesale123')
        wholesaler.save()
        print("✅ Wholesaler password reset to 'wholesale123'")
        
        # Reset investor password
        investor = User.objects.get(username='investor')
        investor.set_password('invest123')
        investor.save()
        print("✅ Investor password reset to 'invest123'")
        
        # Verify admin password works
        admin = User.objects.get(username='admin')
        print(f"✅ Admin user exists: {admin.username}")
        
        # Verify all users
        print("\n=== USER VERIFICATION ===")
        for user in User.objects.all():
            print(f"  - {user.username} - {user.role} - Active: {user.is_active} - Email: {user.email}")
            
        print("\n=== PASSWORD RESET COMPLETED ===")
        print("Test credentials:")
        print("  - admin / admin123")
        print("  - wholesaler / wholesale123") 
        print("  - investor / invest123")
        
    except User.DoesNotExist as e:
        print(f"❌ User not found: {e}")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == '__main__':
    fix_user_passwords()
