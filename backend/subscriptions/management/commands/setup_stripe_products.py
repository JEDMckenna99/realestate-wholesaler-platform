from django.core.management.base import BaseCommand
from django.conf import settings
import stripe
from subscriptions.models import SubscriptionPlan


class Command(BaseCommand):
    help = 'Set up Stripe products and prices for REI Central subscriptions'

    def add_arguments(self, parser):
        parser.add_argument(
            '--test',
            action='store_true',
            help='Use test mode (requires test keys to be set)',
        )

    def handle(self, *args, **options):
        # Initialize Stripe
        stripe.api_key = settings.STRIPE_SECRET_KEY
        
        if not stripe.api_key:
            self.stdout.write(
                self.style.ERROR('STRIPE_SECRET_KEY not configured in settings')
            )
            return

        self.stdout.write('Setting up REI Central subscription plans...')

        try:
            # Create or get the main product
            product_name = "REI Central Professional"
            product_description = ("Access to REI Central's premium platform for real estate "
                                 "wholesalers and investors. Connect with verified partners, "
                                 "access advanced analytics, and streamline your deals.")

            # Check if product already exists
            products = stripe.Product.list(limit=100)
            existing_product = None
            for product in products.data:
                if product.name == product_name:
                    existing_product = product
                    break

            if existing_product:
                self.stdout.write(f'Using existing product: {existing_product.id}')
                product = existing_product
            else:
                # Create new product
                product = stripe.Product.create(
                    name=product_name,
                    description=product_description,
                    metadata={
                        'platform': 'rei-central',
                        'type': 'professional-subscription'
                    }
                )
                self.stdout.write(f'Created product: {product.id}')

            # Create or get the $250/month price
            price_amount = 25000  # $250.00 in cents
            price_currency = 'usd'
            price_interval = 'month'

            # Check if price already exists
            prices = stripe.Price.list(product=product.id, limit=100)
            existing_price = None
            for price in prices.data:
                if (price.unit_amount == price_amount and 
                    price.currency == price_currency and
                    price.recurring['interval'] == price_interval):
                    existing_price = price
                    break

            if existing_price:
                self.stdout.write(f'Using existing price: {existing_price.id}')
                price = existing_price
            else:
                # Create new price
                price = stripe.Price.create(
                    unit_amount=price_amount,
                    currency=price_currency,
                    recurring={'interval': price_interval},
                    product=product.id,
                    metadata={
                        'platform': 'rei-central',
                        'plan': 'professional-monthly'
                    }
                )
                self.stdout.write(f'Created price: {price.id}')

            # Create or update the local subscription plan
            plan_features = [
                "Unlimited property listings",
                "Access to verified investor network",
                "Advanced market analytics",
                "Direct messaging with partners",
                "Priority customer support",
                "Monthly market reports",
                "Deal comparison tools",
                "Automated follow-up system"
            ]

            plan, created = SubscriptionPlan.objects.update_or_create(
                stripe_price_id=price.id,
                defaults={
                    'name': 'Professional Monthly',
                    'description': 'Full access to REI Central professional features',
                    'price': 250.00,
                    'billing_period': 'monthly',
                    'stripe_product_id': product.id,
                    'features': plan_features,
                    'is_active': True
                }
            )

            if created:
                self.stdout.write(
                    self.style.SUCCESS(f'Created local subscription plan: {plan.name}')
                )
            else:
                self.stdout.write(
                    self.style.SUCCESS(f'Updated local subscription plan: {plan.name}')
                )

            # Display summary
            self.stdout.write('\n' + '='*50)
            self.stdout.write(self.style.SUCCESS('SETUP COMPLETE!'))
            self.stdout.write('='*50)
            self.stdout.write(f'Product ID: {product.id}')
            self.stdout.write(f'Price ID: {price.id}')
            self.stdout.write(f'Amount: ${price.unit_amount / 100:.2f} {price.currency.upper()}')
            self.stdout.write(f'Interval: {price.recurring["interval"]}')
            self.stdout.write(f'Local Plan ID: {plan.id}')
            self.stdout.write('\nYou can now use these IDs in your frontend to create subscriptions.')
            
            if options['test']:
                self.stdout.write(
                    self.style.WARNING('\nNote: This was set up in TEST mode. '
                                     'Remember to run again with production keys for live mode.')
                )

        except stripe.error.StripeError as e:
            self.stdout.write(
                self.style.ERROR(f'Stripe error: {e}')
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error: {e}')
            )
