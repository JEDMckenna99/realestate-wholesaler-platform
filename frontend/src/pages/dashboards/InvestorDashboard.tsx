import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsAPI, interestAPI, dealsAPI } from '../../services/api';

interface DashboardStats {
  total_interests: number;
  contacted_interests: number;
  total_deals: number;
}

interface Interest {
  id: number;
  listing: {
    id: number;
    title: string;
    price: number;
    address: string;
    city: string;
    state: string;
    images: Array<{ id: number; image: string; }>;
  };
  message: string;
  phone_number: string;
  preferred_contact_method: string;
  created_at: string;
  contacted: boolean;
}

interface Deal {
  id: number;
  listing: {
    id: number;
    title: string;
    address: string;
    city: string;
    state: string;
  };
  investor: {
    id: number;
    first_name: string;
    last_name: string;
  };
  wholesaler: {
    id: number;
    first_name: string;
    last_name: string;
  };
  purchase_price: number;
  closing_date: string;
  status: string;
  created_at: string;
}

const InvestorDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [statsResponse, interestsResponse, dealsResponse] = await Promise.all([
        analyticsAPI.getDashboardStats(),
        interestAPI.getInterests(),
        dealsAPI.getDeals()
      ]);

      console.log('Investor Dashboard - Stats response:', statsResponse.data);
      console.log('Investor Dashboard - Interests response:', interestsResponse.data);
      console.log('Investor Dashboard - Deals response:', dealsResponse.data);

      setStats(statsResponse.data);

      const interestsData = Array.isArray(interestsResponse.data) 
        ? interestsResponse.data 
        : interestsResponse.data?.results || interestsResponse.data?.data || [];
      setInterests(interestsData);

      const dealsData = Array.isArray(dealsResponse.data) 
        ? dealsResponse.data 
        : dealsResponse.data?.results || dealsResponse.data?.data || [];
      setDeals(dealsData);

    } catch (err) {
      console.error('Error fetching investor dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      pending: 'bg-yellow-100 text-yellow-800',
      active: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusClasses[status as keyof typeof statusClasses] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading investor dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Investor Dashboard</h1>
            <p className="text-gray-600 mt-2">Track your property interests and investment deals</p>
          </div>
          <Link
            to="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Properties
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Property Interests</p>
                <p className="text-2xl font-bold text-gray-900">{interests.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Contacted</p>
                <p className="text-2xl font-bold text-gray-900">{interests.filter(i => i.contacted).length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h3M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Deals</p>
                <p className="text-2xl font-bold text-gray-900">{deals.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Your Property Interests */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Your Property Interests</h2>
              <p className="text-gray-600 text-sm mt-1">Properties you've shown interest in</p>
            </div>
            <div className="p-6">
              {interests.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No property interests yet</p>
                  <Link
                    to="/"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Browse Properties
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {interests.slice(0, 5).map((interest) => (
                    <div key={interest.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{interest.listing.title}</h3>
                          <p className="text-sm text-gray-600">
                            {interest.listing.address}, {interest.listing.city}, {interest.listing.state}
                          </p>
                          <p className="text-lg font-bold text-green-600">{formatPrice(interest.listing.price)}</p>
                          
                          {interest.message && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                              <p className="text-gray-700">Your message: "{interest.message}"</p>
                            </div>
                          )}
                          
                          <div className="mt-2 flex items-center space-x-2">
                            {interest.contacted ? (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                Contacted by Wholesaler
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                                Pending Contact
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>{formatDate(interest.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Link
                          to={`/listings/${interest.listing.id}`}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                        >
                          View Property
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Investment Deals */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Investment Deals</h2>
              <p className="text-gray-600 text-sm mt-1">Your active and completed deals</p>
            </div>
            <div className="p-6">
              {deals.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No investment deals yet</p>
              ) : (
                <div className="space-y-4">
                  {deals.slice(0, 5).map((deal) => (
                    <div key={deal.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{deal.listing.title}</h3>
                          <p className="text-sm text-gray-600">
                            {deal.listing.address}, {deal.listing.city}, {deal.listing.state}
                          </p>
                          <p className="text-lg font-bold text-green-600">{formatPrice(deal.purchase_price)}</p>
                          
                          <div className="mt-2">
                            <p className="text-sm text-gray-600">
                              Wholesaler: {deal.wholesaler.first_name} {deal.wholesaler.last_name}
                            </p>
                            {deal.closing_date && (
                              <p className="text-sm text-gray-600">
                                Closing Date: {formatDate(deal.closing_date)}
                              </p>
                            )}
                          </div>
                          
                          <div className="mt-2">
                            {getStatusBadge(deal.status)}
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>{formatDate(deal.created_at)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              <svg className="w-8 h-8 text-blue-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="font-medium text-gray-900">Browse Properties</p>
              <p className="text-sm text-gray-600">Find new investment opportunities</p>
            </Link>
            
            <div className="p-4 border border-gray-200 rounded-lg text-center opacity-50">
              <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5-5-5h5v-5a7.5 7.5 0 00-15 0v5h5l-5 5-5-5h5V7a9.5 9.5 0 0119 0v10z" />
              </svg>
              <p className="font-medium text-gray-900">Set Alerts</p>
              <p className="text-sm text-gray-600">Get notified of new properties (Coming Soon)</p>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg text-center opacity-50">
              <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="font-medium text-gray-900">Financial Tracker</p>
              <p className="text-sm text-gray-600">Track your investment performance (Coming Soon)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestorDashboard;
