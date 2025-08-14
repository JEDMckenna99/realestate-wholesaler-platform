import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listingsAPI, analyticsAPI, interestAPI } from '../../services/api';

interface DashboardStats {
  total_listings: number;
  approved_listings: number;
  pending_listings: number;
  total_interests: number;
}

interface Listing {
  id: number;
  title: string;
  price: number;
  address: string;
  city: string;
  state: string;
  status: string;
  created_at: string;
  images: Array<{ id: number; image: string; }>;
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
  };
  investor: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  message: string;
  phone_number: string;
  preferred_contact_method: string;
  created_at: string;
  contacted: boolean;
}

const WholesalerDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [statsResponse, listingsResponse, interestsResponse] = await Promise.all([
        analyticsAPI.getDashboardStats(),
        listingsAPI.getMyListings(),
        interestAPI.getInterests() // This will get interests for wholesaler's listings
      ]);

      console.log('Wholesaler Dashboard - Stats response:', statsResponse.data);
      console.log('Wholesaler Dashboard - Listings response:', listingsResponse.data);
      console.log('Wholesaler Dashboard - Interests response:', interestsResponse.data);

      setStats(statsResponse.data);

      const listingsData = Array.isArray(listingsResponse.data) 
        ? listingsResponse.data 
        : listingsResponse.data?.results || listingsResponse.data?.data || [];
      setListings(listingsData);

      const interestsData = Array.isArray(interestsResponse.data) 
        ? interestsResponse.data 
        : interestsResponse.data?.results || interestsResponse.data?.data || [];
      setInterests(interestsData);

    } catch (err) {
      console.error('Error fetching wholesaler dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteListing = async (listingId: number) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) {
      return;
    }

    try {
      await listingsAPI.deleteListing(listingId);
      fetchData(); // Refresh data
      alert('Listing deleted successfully!');
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing. Please try again.');
    }
  };

  const handleMarkContacted = async (interestId: number) => {
    try {
      await interestAPI.markInterestContacted(interestId);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error marking interest as contacted:', error);
      alert('Failed to update contact status. Please try again.');
    }
  };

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
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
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
        <div className="text-lg text-gray-600">Loading wholesaler dashboard...</div>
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
            <h1 className="text-3xl font-bold text-gray-900">Wholesaler Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage your property listings and investor interests</p>
          </div>
          <Link
            to="/create-listing"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            + Create New Listing
          </Link>
        </div>

        {/* Basic Stats Grid - FREE for basic dashboard navigation */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h3M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Your Listings</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_listings}</p>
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
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.approved_listings}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pending_listings}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Investor Interests</p>
                  <p className="text-2xl font-bold text-gray-900">{interests.length}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PREMIUM ANALYTICS SECTION - PROTECTED */}
        <div className="bg-white rounded-lg shadow mb-8" data-lemma-protect="medium" data-lemma-id="wholesaler-premium-analytics">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">🔒 Premium Analytics</h2>
            <p className="text-gray-600 text-sm mt-1">Advanced insights for verified wholesalers</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  ${((stats?.total_listings || 0) * 15000).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600 mt-1">Estimated Portfolio Value</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {((stats?.approved_listings || 0) * 1.2).toFixed(1)}%
                </div>
                <p className="text-sm text-gray-600 mt-1">Average ROI</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {Math.round((stats?.total_interests || 0) / (stats?.total_listings || 1) * 100)}%
                </div>
                <p className="text-sm text-gray-600 mt-1">Conversion Rate</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Your Listings */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Your Listings</h2>
              <p className="text-gray-600 text-sm mt-1">Manage your property listings</p>
            </div>
            <div className="p-6">
              {listings.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No listings yet</p>
                  <Link
                    to="/create-listing"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Create Your First Listing
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {listings.slice(0, 5).map((listing) => (
                    <div key={listing.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{listing.title}</h3>
                          <p className="text-sm text-gray-600">{listing.address}, {listing.city}, {listing.state}</p>
                          <p className="text-lg font-bold text-green-600">{formatPrice(listing.price)}</p>
                          <div className="mt-2">
                            {getStatusBadge(listing.status)}
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>{formatDate(listing.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Link
                          to={`/listings/${listing.id}/edit`}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(listing.id)}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Investor Interests - Protected Contact Information */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Investor Interests</h2>
              <p className="text-gray-600 text-sm mt-1">Investors interested in your properties</p>
            </div>
            <div className="p-6" data-lemma-protect="high" data-lemma-id="wholesaler-investor-contacts">
              {interests.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No investor interests yet</p>
              ) : (
                <div className="space-y-4">
                  {interests.slice(0, 5).map((interest) => (
                    <div key={interest.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="mb-3">
                        <h3 className="font-semibold text-gray-900">{interest.listing.title}</h3>
                        <p className="text-sm text-gray-600" data-lemma-protect="medium">
                          {interest.listing.address}, {interest.listing.city}, {interest.listing.state}
                        </p>
                        <p className="text-lg font-bold text-green-600" data-lemma-protect="medium">{formatPrice(interest.listing.price)}</p>
                      </div>
                      
                      {/* Protected investor contact details */}
                      <div className="bg-gray-50 p-3 rounded mb-3" data-lemma-protect="critical" data-lemma-id={`investor-contact-${interest.id}`}>
                        <p className="font-medium text-gray-900">
                          {interest.investor.first_name} {interest.investor.last_name}
                        </p>
                        <p className="text-sm text-gray-600">{interest.investor.email}</p>
                        {interest.phone_number && (
                          <p className="text-sm text-gray-600">{interest.phone_number}</p>
                        )}
                        <p className="text-sm text-gray-600 mt-1">
                          Preferred contact: {interest.preferred_contact_method}
                        </p>
                        {interest.message && (
                          <p className="text-sm text-gray-700 mt-2">"{interest.message}"</p>
                        )}
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">{formatDate(interest.created_at)}</span>
                        {!interest.contacted && (
                          <button
                            onClick={() => handleMarkContacted(interest.id)}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                          >
                            Mark as Contacted
                          </button>
                        )}
                        {interest.contacted && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded">
                            Contacted
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WholesalerDashboard;
