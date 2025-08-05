from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from django.utils import timezone
from .models import EmailNotification, NotificationPreference

def send_email_notification(recipient, notification_type, subject, message, html_message=None, **context):
    """
    Send an email notification and log it in the database
    """
    try:
        # Create notification record
        notification = EmailNotification.objects.create(
            recipient=recipient,
            notification_type=notification_type,
            subject=subject,
            message=message,
            html_message=html_message or '',
            listing_id=context.get('listing_id'),
            interest_id=context.get('interest_id')
        )
        
        # Send email
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient.email],
            html_message=html_message,
            fail_silently=False
        )
        
        # Mark as sent
        notification.is_sent = True
        notification.sent_at = timezone.now()
        notification.save()
        
        return True
        
    except Exception as e:
        # Log error
        if 'notification' in locals():
            notification.error_message = str(e)
            notification.save()
        return False

def send_listing_approval_notification(listing):
    """Send notification when a listing is approved or rejected"""
    if not listing.wholesaler.email_notifications:
        return
    
    if listing.status == 'approved':
        subject = f"Your listing '{listing.title}' has been approved!"
        message = f"""
        Great news! Your property listing has been approved and is now live on our platform.
        
        Listing: {listing.title}
        Price: ${listing.price:,.2f}
        Address: {listing.address}, {listing.city}, {listing.state}
        
        You can view your listing at: [listing URL would go here]
        
        Best regards,
        Real Estate Wholesaler Team
        """
        notification_type = 'listing_approved'
    else:
        subject = f"Your listing '{listing.title}' needs revisions"
        message = f"""
        Your property listing requires some revisions before it can be approved.
        
        Listing: {listing.title}
        Price: ${listing.price:,.2f}
        Address: {listing.address}, {listing.city}, {listing.state}
        
        Please review and update your listing, then resubmit for approval.
        
        Best regards,
        Real Estate Wholesaler Team
        """
        notification_type = 'listing_rejected'
    
    return send_email_notification(
        recipient=listing.wholesaler,
        notification_type=notification_type,
        subject=subject,
        message=message,
        listing_id=listing.id
    )

def send_interest_notification(interest):
    """Send notification when someone expresses interest in a listing"""
    listing = interest.listing
    
    # Notify wholesaler
    if listing.wholesaler.email_notifications:
        subject = f"New interest in your listing: {listing.title}"
        message = f"""
        Someone is interested in your property listing!
        
        Listing: {listing.title}
        Price: ${listing.price:,.2f}
        Address: {listing.address}, {listing.city}, {listing.state}
        
        Investor: {interest.investor.first_name} {interest.investor.last_name}
        Email: {interest.investor.email}
        Phone: {interest.phone_number or 'Not provided'}
        Preferred Contact: {interest.get_preferred_contact_method_display()}
        
        Message from investor:
        {interest.message}
        
        Please contact them directly to discuss the opportunity.
        
        Best regards,
        Real Estate Wholesaler Team
        """
        
        send_email_notification(
            recipient=listing.wholesaler,
            notification_type='new_interest',
            subject=subject,
            message=message,
            listing_id=listing.id,
            interest_id=interest.id
        )
    
    # Notify admin (Ethan)
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    try:
        admin_user = User.objects.filter(is_superuser=True).first()
        if admin_user and admin_user.email_notifications:
            subject = f"New property interest: {listing.title}"
            message = f"""
            New interest has been expressed in a property listing.
            
            Listing: {listing.title}
            Price: ${listing.price:,.2f}
            Wholesaler: {listing.wholesaler.username}
            
            Investor: {interest.investor.first_name} {interest.investor.last_name}
            Email: {interest.investor.email}
            Phone: {interest.phone_number or 'Not provided'}
            
            Message: {interest.message}
            """
            
            send_email_notification(
                recipient=admin_user,
                notification_type='new_interest',
                subject=subject,
                message=message,
                listing_id=listing.id,
                interest_id=interest.id
            )
    except Exception:
        pass  # Don't fail if admin notification fails

def send_new_listing_alerts(listing):
    """Send alerts to investors who match the listing criteria"""
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    # Find investors who want new listing notifications
    investors = User.objects.filter(
        role='investor',
        new_listings_notifications=True,
        email_notifications=True
    )
    
    for investor in investors:
        # Check if listing matches their preferences
        if should_send_listing_alert(investor, listing):
            subject = f"New property matches your criteria: {listing.title}"
            message = f"""
            A new property listing matches your search preferences!
            
            {listing.title}
            Price: ${listing.price:,.2f}
            Address: {listing.address}, {listing.city}, {listing.state}
            
            Property Details:
            - Type: {listing.get_property_type_display()}
            - Bedrooms: {listing.bedrooms or 'N/A'}
            - Bathrooms: {listing.bathrooms or 'N/A'}
            - Square Feet: {listing.square_feet or 'N/A'}
            
            {listing.description[:200]}...
            
            View full details: [listing URL would go here]
            
            Best regards,
            Real Estate Wholesaler Team
            """
            
            send_email_notification(
                recipient=investor,
                notification_type='new_listing',
                subject=subject,
                message=message,
                listing_id=listing.id
            )

def should_send_listing_alert(investor, listing):
    """Check if a listing matches an investor's alert criteria"""
    # Check price range
    if investor.preferred_min_price and listing.price < investor.preferred_min_price:
        return False
    
    if investor.preferred_max_price and listing.price > investor.preferred_max_price:
        return False
    
    # Check area codes
    if investor.preferred_area_codes:
        preferred_codes = [code.strip() for code in investor.preferred_area_codes.split(',')]
        if listing.area_code not in preferred_codes and listing.zip_code not in preferred_codes:
            return False
    
    return True