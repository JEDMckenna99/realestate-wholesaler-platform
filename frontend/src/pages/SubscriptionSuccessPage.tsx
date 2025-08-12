import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { stripeService, Subscription } from '../services/stripeService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';

const SubscriptionSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      navigate('/pricing');
      return;
    }

    // Fetch the updated subscription status
    const fetchSubscription = async () => {
      try {
        // Wait a moment for webhook to process
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const subscriptionData = await stripeService.getUserSubscription();
        setSubscription(subscriptionData);
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [sessionId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rei-cream via-white to-rei-cream/30">
        <div className="text-center">
          <div className="mb-4">
            <LoadingSpinner size="lg" />
          </div>
          <p className="text-rei-charcoal/70">Setting up your subscription...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rei-cream via-white to-rei-cream/30 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-10 h-10 text-green-600" />
            </div>
          </div>

          {/* Success Message */}
          <h1 className="text-2xl font-bold text-rei-charcoal mb-4 font-playfair">
            Welcome to REI Central!
          </h1>
          
          <p className="text-rei-charcoal/70 mb-6">
            Your subscription has been successfully activated. You now have full access to all premium features.
          </p>

          {/* Subscription Details */}
          {subscription && (
            <div className="bg-rei-cream/30 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold text-rei-charcoal mb-2">Subscription Details:</h3>
              <div className="space-y-1 text-sm text-rei-charcoal/70">
                <p><span className="font-medium">Plan:</span> {subscription.plan.name}</p>
                <p><span className="font-medium">Amount:</span> ${subscription.plan.price}/{subscription.plan.billing_period}</p>
                <p><span className="font-medium">Next billing:</span> {stripeService.formatDate(subscription.current_period_end)}</p>
                <p><span className="font-medium">Status:</span> 
                  <span className={`ml-1 px-2 py-1 rounded-full text-xs ${stripeService.getStatusColor(subscription.status)}`}>
                    {stripeService.getStatusText(subscription.status)}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* What's Next */}
          <div className="bg-rei-gold/10 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-rei-charcoal mb-2">What's Next?</h3>
            <ul className="text-sm text-rei-charcoal/70 space-y-1">
              <li>• Explore your dashboard to see all features</li>
              <li>• Connect with verified investors and wholesalers</li>
              <li>• Access advanced market analytics</li>
              <li>• Start listing your properties</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => navigate('/dashboard')}
              variant="primary"
              size="lg"
              fullWidth
            >
              Go to Dashboard
            </Button>
            
            <Button
              onClick={() => navigate('/subscription')}
              variant="ghost"
              size="md"
              fullWidth
            >
              Manage Subscription
            </Button>
          </div>

          {/* Support */}
          <p className="text-xs text-rei-charcoal/60 mt-6">
            Need help? Contact us at{' '}
            <a href="mailto:support@reicentral.com" className="text-rei-gold hover:underline">
              support@reicentral.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionSuccessPage;
