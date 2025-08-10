#!/usr/bin/env python
"""Check actual usernames in the database"""

import os
import sys
import django

# Add backend to path and setup Django
sys.path.append('backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User

def check_usernames():
    print("=== CURRENT USER CREDENTIALS ===")
    
    users = User.objects.all()
    for user in users:
        print(f"Username: {user.username}")
        print(f"Email: {user.email}")
        print(f"Role: {user.role}")
        print(f"Active: {user.is_active}")
        print("-" * 30)
    
    print("\n=== CORRECT DEMO CREDENTIALS ===")
    print("Admin: admin / admin123")
    print("Wholesaler: wholesaler / wholesale123") 
    print("Investor: investor / invest123")

if __name__ == '__main__':
    check_usernames()
