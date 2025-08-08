from django.core.management.base import BaseCommand
from users.models import User

class Command(BaseCommand):
    help = 'Create test users for REI Central application'

    def handle(self, *args, **options):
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
            self.stdout.write(
                self.style.SUCCESS(f'✅ Created admin user: {admin_user.username}')
            )
        else:
            self.stdout.write(
                self.style.WARNING('ℹ️  Admin user already exists')
            )
        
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
            self.stdout.write(
                self.style.SUCCESS(f'✅ Created wholesaler user: {wholesaler_user.username}')
            )
        else:
            self.stdout.write(
                self.style.WARNING('ℹ️  Wholesaler user already exists')
            )
        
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
            self.stdout.write(
                self.style.SUCCESS(f'✅ Created investor user: {investor_user.username}')
            )
        else:
            self.stdout.write(
                self.style.WARNING('ℹ️  Investor user already exists')
            )

        self.stdout.write(
            self.style.SUCCESS('\n🎉 Test users setup complete!')
        )
        self.stdout.write('\n📋 Login credentials:')
        self.stdout.write('Admin: username=admin, password=admin123')
        self.stdout.write('Wholesaler: username=wholesaler, password=wholesaler123')
        self.stdout.write('Investor: username=investor, password=investor123')
