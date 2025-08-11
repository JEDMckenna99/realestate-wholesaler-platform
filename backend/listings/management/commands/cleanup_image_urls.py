#!/usr/bin/env python3
"""
Management command to clean up malformed Cloudinary image URLs
"""
from django.core.management.base import BaseCommand
from listings.models import ListingImage
import re


class Command(BaseCommand):
    help = 'Clean up malformed Cloudinary image URLs in the database'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be changed without making changes',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        
        self.stdout.write('🔍 Scanning for malformed Cloudinary URLs...\n')
        
        # Find images with malformed URLs
        malformed_images = []
        all_images = ListingImage.objects.all()
        
        for image in all_images:
            url = str(image.image)
            
            # Check for malformed Cloudinary URLs
            # Malformed: https://res.cloudinary.com/dmqtja5s4/media/listings/...
            # Malformed: https://res.cloudinary.com/dmqtja5s4/listings/...
            # Correct: https://res.cloudinary.com/dmqtja5s4/image/upload/...
            
            if 'res.cloudinary.com' in url and '/image/upload/' not in url:
                malformed_images.append(image)
                self.stdout.write(f'❌ Found malformed URL: {url}')
        
        if not malformed_images:
            self.stdout.write(self.style.SUCCESS('✅ No malformed URLs found!'))
            return
        
        self.stdout.write(f'\n📊 Found {len(malformed_images)} images with malformed URLs\n')
        
        if dry_run:
            self.stdout.write(self.style.WARNING('🔍 DRY RUN MODE - No changes will be made\n'))
            for image in malformed_images:
                self.stdout.write(f'Would delete: {image.image}')
            return
        
        # Ask for confirmation
        confirm = input(f'Do you want to delete these {len(malformed_images)} malformed image records? (y/N): ')
        
        if confirm.lower() != 'y':
            self.stdout.write('❌ Operation cancelled')
            return
        
        # Delete the malformed image records
        deleted_count = 0
        for image in malformed_images:
            self.stdout.write(f'🗑️  Deleting malformed image: {image.image}')
            image.delete()
            deleted_count += 1
        
        self.stdout.write(
            self.style.SUCCESS(
                f'✅ Successfully deleted {deleted_count} malformed image records!\n'
                f'💡 Users can now re-upload images and they will work correctly.'
            )
        )
