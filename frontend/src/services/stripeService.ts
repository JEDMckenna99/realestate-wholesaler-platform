import { loadStripe, Stripe } from '@stripe/stripe-js';
import api from './api';

let stripePromise: Promise<Stripe | null>;

// Initialize Stripe with publishable key
const initializeStripe = async (): Promise<Stripe | null> => {
  try {
    // Get Stripe config from backend
    const response = await api.get('/subscriptions/config/');
    const { publishable_key } = response.data;
    
    if (!publishable_key) {
      console.error('Stripe publishable key not configured');
      return null;
    }
    
    return await loadStripe(publishable_key);
  } catch (error) {
    console.error('Error initializing Stripe:', error);
    return null;
  }
};

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    stripePromise = initializeStripe();
  }
  return stripePromise;
};

export interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  price: number;
  billing_period: string;
  stripe_price_id: string;
  features: string[];
  is_active: boolean;
}

export interface Subscription {
  id: number;
  plan: SubscriptionPlan;
  user_email: string;
  user_name: string;
  status: string;
  current_period_start: string;
  current_period_end: string;
  trial_end?: string;
  cancel_at_period_end: boolean;
  is_active: boolean;
  is_expired: boolean;
  days_until_renewal: number;
  created_at: string;
  updated_at: string;
}

export interface PaymentHistory {
  id: number;
  amount: number;
  currency: string;
  status: string;
  payment_date: string;
  created_at: string;
}

export interface SubscriptionStatus {
  subscription: Subscription | null;
  is_active: boolean;
  is_expired: boolean;
  days_until_renewal: number;
  recent_payments: PaymentHistory[];
}

class StripeService {
  // Get available subscription plans
  async getPlans(): Promise<SubscriptionPlan[]> {
    const response = await api.get('/subscriptions/plans/');
    return response.data;
  }

  // Get current user's subscription
  async getUserSubscription(): Promise<Subscription | null> {
    try {
      const response = await api.get('/subscriptions/user/');
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Get detailed subscription status
  async getSubscriptionStatus(): Promise<SubscriptionStatus> {
    const response = await api.get('/subscriptions/status/');
    return response.data;
  }

  // Create checkout session and redirect to Stripe Checkout
  async createCheckoutSession(priceId: string): Promise<void> {
    const response = await api.post('/subscriptions/checkout/', {
      price_id: priceId
    });
    
    const { checkout_url } = response.data;
    
    // Redirect to Stripe Checkout
    window.location.href = checkout_url;
  }

  // Cancel subscription
  async cancelSubscription(cancelImmediately: boolean = false): Promise<Subscription> {
    const response = await api.post('/subscriptions/cancel/', {
      cancel_immediately: cancelImmediately
    });
    return response.data;
  }

  // Reactivate subscription
  async reactivateSubscription(): Promise<Subscription> {
    const response = await api.post('/subscriptions/reactivate/');
    return response.data;
  }

  // Create customer portal session and redirect
  async openCustomerPortal(): Promise<void> {
    const response = await api.post('/subscriptions/portal/');
    const { portal_url } = response.data;
    
    // Open in new window
    window.open(portal_url, '_blank');
  }

  // Format price for display
  formatPrice(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  }

  // Format date for display
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  // Get status badge color
  getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'trialing':
        return 'bg-blue-100 text-blue-800';
      case 'past_due':
        return 'bg-yellow-100 text-yellow-800';
      case 'canceled':
        return 'bg-red-100 text-red-800';
      case 'unpaid':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  // Get friendly status text
  getStatusText(status: string): string {
    switch (status) {
      case 'active':
        return 'Active';
      case 'trialing':
        return 'Trial';
      case 'past_due':
        return 'Past Due';
      case 'canceled':
        return 'Canceled';
      case 'unpaid':
        return 'Unpaid';
      case 'incomplete':
        return 'Incomplete';
      case 'incomplete_expired':
        return 'Expired';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  }
}

export const stripeService = new StripeService();
