import React, { useState, useEffect } from 'react';
import { 
  CreditCardIcon, 
  CalendarIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { stripeService, SubscriptionStatus } from '../services/stripeService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const SubscriptionManagementPage: React.FC = () => {
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchSubscriptionStatus();
  }, []);

  const fetchSubscriptionStatus = async () => {
    try {
      const status = await stripeService.getSubscriptionStatus();
      setSubscriptionStatus(status);
    } catch (error) {
      console.error('Error fetching subscription status:', error);
      toast.error('Failed to load subscription information');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async (immediate: boolean = false) => {
    const action = immediate ? 'cancel-immediate' : 'cancel-end-period';
    setActionLoading(action);
    
    try {
      await stripeService.cancelSubscription(immediate);
      toast.success(immediate ? 'Subscription canceled' : 'Subscription will cancel at the end of the current period');
      await fetchSubscriptionStatus();
    } catch (error: any) {
      console.error('Error canceling subscription:', error);
      toast.error(error.response?.data?.error || 'Failed to cancel subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReactivateSubscription = async () => {
    setActionLoading('reactivate');
    
    try {
      await stripeService.reactivateSubscription();
      toast.success('Subscription reactivated successfully');
      await fetchSubscriptionStatus();
    } catch (error: any) {
      console.error('Error reactivating subscription:', error);
      toast.error(error.response?.data?.error || 'Failed to reactivate subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenCustomerPortal = async () => {
    setActionLoading('portal');
    
    try {
      await stripeService.openCustomerPortal();
    } catch (error: any) {
      console.error('Error opening customer portal:', error);
      toast.error('Failed to open customer portal');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const { subscription, is_active, is_expired, days_until_renewal, recent_payments } = subscriptionStatus || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-rei-cream via-white to-rei-cream/30 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-rei-charcoal mb-4 font-playfair">
            Subscription Management
          </h1>
          <p className="text-rei-charcoal/70">
            Manage your REI Central subscription and billing information
          </p>
        </div>

        {subscription ? (
          <div className="space-y-8">
            {/* Current Plan */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-rei-charcoal font-playfair">
                  Current Plan
                </h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${stripeService.getStatusColor(subscription.status)}`}>
                  {stripeService.getStatusText(subscription.status)}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-rei-charcoal mb-2">
                    {subscription.plan.name}
                  </h3>
                  <p className="text-rei-charcoal/70 mb-4">
                    {subscription.plan.description}
                  </p>
                  
                  <div className="flex items-center space-x-4 text-rei-charcoal/70">
                    <div className="flex items-center space-x-2">
                      <CreditCardIcon className="w-5 h-5" />
                      <span>${subscription.plan.price}/{subscription.plan.billing_period}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CalendarIcon className="w-5 h-5" />
                      <span>Next billing: {stripeService.formatDate(subscription.current_period_end)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Status Messages */}
                  {subscription.cancel_at_period_end && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                        <div>
                          <h4 className="text-yellow-800 font-medium">Subscription Ending</h4>
                          <p className="text-yellow-700 text-sm">
                            Your subscription will end on {stripeService.formatDate(subscription.current_period_end)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {is_active && !subscription.cancel_at_period_end && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="text-green-800 font-medium">Active Subscription</h4>
                          <p className="text-green-700 text-sm">
                            {days_until_renewal} days until next renewal
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {is_expired && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <XCircleIcon className="w-5 h-5 text-red-600 mt-0.5" />
                        <div>
                          <h4 className="text-red-800 font-medium">Subscription Expired</h4>
                          <p className="text-red-700 text-sm">
                            Your subscription expired on {stripeService.formatDate(subscription.current_period_end)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Plan Features */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-rei-charcoal mb-6 font-playfair">
                Plan Features
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                {subscription.plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircleIcon className="w-5 h-5 text-rei-gold flex-shrink-0" />
                    <span className="text-rei-charcoal">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-rei-charcoal mb-6 font-playfair">
                Manage Subscription
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-rei-charcoal mb-2">Billing Management</h3>
                  <p className="text-rei-charcoal/70 text-sm mb-4">
                    Update payment methods, view invoices, and download receipts
                  </p>
                  <Button
                    onClick={handleOpenCustomerPortal}
                    disabled={actionLoading === 'portal'}
                    variant="primary"
                    size="md"
                  >
                    {actionLoading === 'portal' ? (
                      <div className="flex items-center justify-center">
                        <div className="mr-2">
                          <LoadingSpinner size="sm" />
                        </div>
                        Opening...
                      </div>
                    ) : (
                      'Manage Billing'
                    )}
                  </Button>
                </div>

                <div>
                  <h3 className="font-semibold text-rei-charcoal mb-2">Subscription Control</h3>
                  <p className="text-rei-charcoal/70 text-sm mb-4">
                    Cancel or reactivate your subscription
                  </p>
                  
                  <div className="space-y-2">
                    {subscription.cancel_at_period_end ? (
                      <Button
                        onClick={handleReactivateSubscription}
                        disabled={actionLoading === 'reactivate'}
                        variant="primary"
                        size="md"
                      >
                        {actionLoading === 'reactivate' ? (
                          <div className="flex items-center justify-center">
                            <div className="mr-2">
                              <LoadingSpinner size="sm" />
                            </div>
                            Reactivating...
                          </div>
                        ) : (
                          'Reactivate Subscription'
                        )}
                      </Button>
                    ) : (
                      <>
                        <Button
                          onClick={() => handleCancelSubscription(false)}
                          disabled={actionLoading?.startsWith('cancel')}
                          variant="ghost"
                          size="md"
                          className="text-yellow-600 border-yellow-600 hover:bg-yellow-50"
                        >
                          {actionLoading === 'cancel-end-period' ? (
                            <div className="flex items-center justify-center">
                              <div className="mr-2">
                                <LoadingSpinner size="sm" />
                              </div>
                              Canceling...
                            </div>
                          ) : (
                            'Cancel at Period End'
                          )}
                        </Button>
                        
                        <Button
                          onClick={() => handleCancelSubscription(true)}
                          disabled={actionLoading?.startsWith('cancel')}
                          variant="ghost"
                          size="md"
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          {actionLoading === 'cancel-immediate' ? (
                            <div className="flex items-center justify-center">
                              <div className="mr-2">
                                <LoadingSpinner size="sm" />
                              </div>
                              Canceling...
                            </div>
                          ) : (
                            'Cancel Immediately'
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Payments */}
            {recent_payments && recent_payments.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-semibold text-rei-charcoal mb-6 font-playfair">
                  Recent Payments
                </h2>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 text-rei-charcoal font-medium">Date</th>
                        <th className="text-left py-3 text-rei-charcoal font-medium">Amount</th>
                        <th className="text-left py-3 text-rei-charcoal font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent_payments.map((payment, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-3 text-rei-charcoal/70">
                            {stripeService.formatDate(payment.payment_date)}
                          </td>
                          <td className="py-3 text-rei-charcoal/70">
                            {stripeService.formatPrice(payment.amount, payment.currency)}
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              payment.status === 'succeeded' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {payment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          // No Subscription
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-semibold text-rei-charcoal mb-4 font-playfair">
                No Active Subscription
              </h2>
              <p className="text-rei-charcoal/70 mb-6">
                You don't have an active subscription. Subscribe now to access all premium features.
              </p>
              <Button
                onClick={() => window.location.href = '/pricing'}
                variant="primary"
                size="lg"
              >
                View Pricing Plans
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionManagementPage;
