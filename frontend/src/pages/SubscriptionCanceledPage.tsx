import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircleIcon } from '@heroicons/react/24/outline';
import Button from '../components/common/Button';

const SubscriptionCanceledPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-rei-cream via-white to-rei-cream/30 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {/* Cancel Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
              <XCircleIcon className="w-10 h-10 text-yellow-600" />
            </div>
          </div>

          {/* Cancel Message */}
          <h1 className="text-2xl font-bold text-rei-charcoal mb-4 font-playfair">
            Subscription Canceled
          </h1>
          
          <p className="text-rei-charcoal/70 mb-6">
            No worries! Your subscription process was canceled and no charges were made. 
            You can try again anytime.
          </p>

          {/* Why Subscribe */}
          <div className="bg-rei-cream/30 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-rei-charcoal mb-2">Why Subscribe to REI Central?</h3>
            <ul className="text-sm text-rei-charcoal/70 space-y-1">
              <li>• Connect with verified investors and wholesalers</li>
              <li>• Access advanced market analytics</li>
              <li>• Unlimited property listings</li>
              <li>• Priority customer support</li>
              <li>• 30-day money-back guarantee</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => navigate('/pricing')}
              variant="primary"
              size="lg"
              fullWidth
            >
              Try Again
            </Button>
            
            <Button
              onClick={() => navigate('/dashboard')}
              variant="ghost"
              size="md"
              fullWidth
            >
              Back to Dashboard
            </Button>
          </div>

          {/* Support */}
          <p className="text-xs text-rei-charcoal/60 mt-6">
            Questions? Contact us at{' '}
            <a href="mailto:support@reicentral.com" className="text-rei-gold hover:underline">
              support@reicentral.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCanceledPage;
