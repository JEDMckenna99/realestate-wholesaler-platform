import React from 'react';
import { Link } from 'react-router-dom';
import { MagnifyingGlassIcon, HomeIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import Button from '../components/common/Button';
import { BRAND } from '../utils/constants';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: HomeIcon,
      title: 'Quality Properties',
      description: 'Curated selection of wholesale real estate opportunities from verified wholesalers.',
    },
    {
      icon: MagnifyingGlassIcon,
      title: 'Advanced Search',
      description: 'Find exactly what you\'re looking for with powerful filters and search tools.',
    },
    {
      icon: ChartBarIcon,
      title: 'Market Insights',
      description: 'Make informed decisions with comprehensive market analysis and ROI calculations.',
    },
  ];

  return (
    <div className="min-h-screen bg-rei-off-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-rei-black via-rei-black-light to-rei-black py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-r from-rei-gold/10 to-transparent"></div>
        <div className="relative max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center mb-8">
            <img 
              src={BRAND.LOGO} 
              alt="REI Central Logo" 
              className="h-24 w-24 mr-6"
            />
            <div className="text-left">
              <h1 className="text-5xl md:text-7xl font-elegant font-bold text-rei-gold mb-2">
                {BRAND.NAME}
              </h1>
              <p className="text-xl text-gray-300">
                {BRAND.FULL_NAME}
              </p>
            </div>
          </div>
          <h2 className="text-3xl md:text-5xl font-elegant font-bold text-rei-white mb-6">
            Premium Investment
            <span className="block text-rei-gold">Properties</span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            {BRAND.DESCRIPTION}. Discover your next profitable real estate investment opportunity.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button variant="primary" size="lg">
                Get Started Today
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-elegant font-bold text-rei-black mb-4">
              Why Choose REI?
            </h2>
            <p className="text-xl text-rei-text-gray max-w-2xl mx-auto">
              We connect serious investors with quality wholesale properties, 
              making real estate investing accessible and profitable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-8 bg-white rounded-xl shadow-card hover:shadow-gold-lg transition-all duration-300"
              >
                <div className="w-16 h-16 bg-rei-gold-light rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-8 h-8 text-rei-gold" />
                </div>
                <h3 className="text-2xl font-semibold text-rei-black mb-4">
                  {feature.title}
                </h3>
                <p className="text-rei-text-gray leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-rei-gold py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-rei-black mb-2">500+</div>
              <div className="text-rei-black-light">Properties Listed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-rei-black mb-2">1,200+</div>
              <div className="text-rei-black-light">Active Investors</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-rei-black mb-2">$50M+</div>
              <div className="text-rei-black-light">Properties Sold</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-elegant font-bold text-rei-black mb-6">
            Ready to Start Investing?
          </h2>
          <p className="text-xl text-rei-text-gray mb-8">
            Join thousands of successful investors who trust REI for their real estate investments.
          </p>
          <Link to="/register">
            <Button variant="primary" size="lg">
              Create Your Free Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;