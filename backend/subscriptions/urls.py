from django.urls import path
from . import views

urlpatterns = [
    # Subscription plans
    path('plans/', views.subscription_plans, name='subscription_plans'),
    path('plans/create/', views.create_plan, name='create_plan'),
    path('plans/<int:plan_id>/update/', views.update_plan, name='update_plan'),
    
    # User subscription management
    path('user/', views.user_subscription, name='user_subscription'),
    path('status/', views.subscription_status, name='subscription_status'),
    path('checkout/', views.create_checkout_session, name='create_checkout_session'),
    path('cancel/', views.cancel_subscription, name='cancel_subscription'),
    path('reactivate/', views.reactivate_subscription, name='reactivate_subscription'),
    path('portal/', views.create_customer_portal_session, name='customer_portal'),
    
    # Stripe configuration
    path('config/', views.stripe_config, name='stripe_config'),
    path('admin/stats/', views.admin_subscription_stats, name='admin_subscription_stats'),
    
    # Webhook endpoint
    path('webhook/', views.stripe_webhook, name='stripe_webhook'),
]
