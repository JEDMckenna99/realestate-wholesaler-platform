import React, { useState, useEffect } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { stripeService, SubscriptionPlan } from '../services/stripeService';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const PricingPage: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const plansData = await stripeService.getPlans();
      setPlans(plansData);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast.error('Failed to load pricing plans');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (priceId: string) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to subscribe');
      return;
    }

    setSubscribing(priceId);
    try {
      await stripeService.createCheckoutSession(priceId);
      // User will be redirected to Stripe Checkout
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error('Failed to start checkout process');
      }
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rei-cream via-white to-rei-cream/30">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-rei-charcoal mb-6 font-playfair">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl md:text-2xl text-rei-charcoal/80 max-w-3xl mx-auto leading-relaxed mb-8">
            Get access to REI Central's premium features and connect with serious investors and wholesalers.
          </p>
          <div className="flex justify-center items-center space-x-2 text-rei-charcoal/70">
            <CheckIcon className="w-5 h-5 text-rei-gold" />
            <span>No setup fees</span>
            <span className="mx-2">•</span>
            <CheckIcon className="w-5 h-5 text-rei-gold" />
            <span>Cancel anytime</span>
            <span className="mx-2">•</span>
            <CheckIcon className="w-5 h-5 text-rei-gold" />
            <span>30-day money-back guarantee</span>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {plans.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-rei-charcoal/70 text-lg">
                No pricing plans available at the moment.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-1 lg:grid-cols-1 gap-8 justify-center">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white rounded-2xl shadow-xl border-2 border-rei-gold/20 overflow-hidden transform hover:scale-105 transition-all duration-300 max-w-md mx-auto"
                >
                  {/* Header */}
                  <div className="bg-gradient-to-r from-rei-gold to-rei-gold/80 px-8 py-6 text-center">
                    <h3 className="text-2xl font-bold text-white font-playfair">
                      {plan.name}
                    </h3>
                    <div className="mt-4">
                      <span className="text-5xl font-bold text-white">
                        ${plan.price}
                      </span>
                      <span className="text-white/80 text-lg">
                        /{plan.billing_period}
                      </span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="px-8 py-8">
                    <p className="text-rei-charcoal/70 text-center mb-6">
                      {plan.description}
                    </p>
                    
                    <ul className="space-y-4 mb-8">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start space-x-3">
                          <CheckIcon className="w-5 h-5 text-rei-gold flex-shrink-0 mt-0.5" />
                          <span className="text-rei-charcoal">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <div className="text-center">
                      <Button
                        onClick={() => handleSubscribe(plan.stripe_price_id)}
                        disabled={subscribing === plan.stripe_price_id}
                        variant="primary"
                        size="lg"
                        fullWidth
                      >
                        {subscribing === plan.stripe_price_id ? (
                          <div className="flex items-center justify-center">
                            <div className="mr-2">
                              <LoadingSpinner size="sm" />
                            </div>
                            Processing...
                          </div>
                        ) : (
                          'Start Your Subscription'
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-rei-charcoal mb-12 text-center font-playfair">
            Frequently Asked Questions
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-rei-charcoal mb-3">
                  Can I cancel anytime?
                </h3>
                <p className="text-rei-charcoal/70">
                  Yes, you can cancel your subscription at any time. You'll continue to have access 
                  until the end of your current billing period.
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-rei-charcoal mb-3">
                  Is there a free trial?
                </h3>
                <p className="text-rei-charcoal/70">
                  We offer a 30-day money-back guarantee. If you're not satisfied within the first 
                  30 days, we'll refund your payment in full.
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-rei-charcoal mb-3">
                  What payment methods do you accept?
                </h3>
                <p className="text-rei-charcoal/70">
                  We accept all major credit cards (Visa, Mastercard, American Express) and 
                  bank transfers through our secure payment processor, Stripe.
                </p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-rei-charcoal mb-3">
                  How do I manage my subscription?
                </h3>
                <p className="text-rei-charcoal/70">
                  You can manage your subscription, update payment methods, and view billing 
                  history from your account dashboard or through our customer portal.
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-rei-charcoal mb-3">
                  Do you offer refunds?
                </h3>
                <p className="text-rei-charcoal/70">
                  Yes, we offer a 30-day money-back guarantee for new subscribers. Refunds 
                  are processed within 5-7 business days.
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-rei-charcoal mb-3">
                  Need help getting started?
                </h3>
                <p className="text-rei-charcoal/70">
                  Our support team is here to help! Contact us at support@reicentral.com 
                  or through the chat widget on your dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-rei-charcoal">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-playfair">
            Ready to Transform Your Real Estate Business?
          </h2>
          <p className="text-xl text-rei-cream mb-8">
            Join thousands of successful wholesalers and investors who trust REI Central.
          </p>
          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/register" className="rei-button-primary text-lg px-8 py-3">
                Get Started Today
              </a>
              <a href="/login" className="rei-button-secondary text-lg px-8 py-3 bg-transparent border-2 border-rei-gold text-rei-gold hover:bg-rei-gold hover:text-rei-charcoal">
                Sign In
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default PricingPage;