import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { listingsAPI, interestAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  PlusIcon, 
  HomeIcon, 
  HeartIcon,
  EyeIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const DashboardPage = () => {
  const { user, isWholesaler, isInvestor, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.first_name || user?.username}!
          </h1>
          <p className="text-gray-600 mt-2">
            {isWholesaler && "Manage your property listings and track investor interest."}
            {isInvestor && "Discover new investment opportunities and track your interests."}
            {isAdmin && "Oversee platform operations and approve new listings."}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {isWholesaler && (
            <Link
              to="/create-listing"
              className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-zillow-blue"
            >
              <div className="flex items-center">
                <PlusIcon className="w-8 h-8 text-zillow-blue mr-4" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Add New Listing</h3>
                  <p className="text-gray-600">List a new property for investors</p>
                </div>
              </div>
            </Link>
          )}

          <Link
            to="/"
            className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-zillow-green"
          >
            <div className="flex items-center">
              <HomeIcon className="w-8 h-8 text-zillow-green mr-4" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Browse Properties</h3>
                <p className="text-gray-600">Explore available listings</p>
              </div>
            </div>
          </Link>

          <Link
            to="/profile"
            className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-purple-500"
          >
            <div className="flex items-center">
              <EyeIcon className="w-8 h-8 text-purple-500 mr-4" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">View Profile</h3>
                <p className="text-gray-600">Update your information</p>
              </div>
            </div>
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-red-500"
            >
              <div className="flex items-center">
                <CheckCircleIcon className="w-8 h-8 text-red-500 mr-4" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Admin Panel</h3>
                  <p className="text-gray-600">Manage platform operations</p>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Content based on user role */}
        {isWholesaler && <WholesalerDashboard />}
        {isInvestor && <InvestorDashboard />}
        {isAdmin && <AdminDashboard />}
      </div>
    </div>
  );
};

// Wholesaler Dashboard Component
const WholesalerDashboard = () => {
  const { data: myListings, isLoading } = useQuery(
    'my-listings',
    () => listingsAPI.getMyListings()
  );

  const listings = myListings?.data || [];

  if (isLoading) {
    return <LoadingSpinner size="large" />;
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-gray-900">{listings.length}</div>
          <div className="text-gray-600">Total Listings</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {listings.filter(l => l.status === 'approved').length}
          </div>
          <div className="text-gray-600">Approved</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-yellow-600">
            {listings.filter(l => l.status === 'pending').length}
          </div>
          <div className="text-gray-600">Pending</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-red-600">
            {listings.filter(l => l.status === 'rejected').length}
          </div>
          <div className="text-gray-600">Rejected</div>
        </div>
      </div>

      {/* Recent Listings */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Recent Listings</h2>
        </div>
        <div className="p-6">
          {listings.length === 0 ? (
            <div className="text-center py-8">
              <HomeIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No listings yet</h3>
              <p className="text-gray-600 mb-4">
                Start by creating your first property listing.
              </p>
              <Link to="/create-listing" className="btn-primary">
                Create Listing
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {listings.slice(0, 5).map((listing) => (
                <div key={listing.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{listing.title}</h3>
                    <p className="text-gray-600">${listing.price?.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      listing.status === 'approved' ? 'bg-green-100 text-green-800' :
                      listing.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {listing.status}
                    </span>
                    <Link
                      to={`/listings/${listing.id}`}
                      className="text-zillow-blue hover:text-blue-700"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Investor Dashboard Component
const InvestorDashboard = () => {
  const { data: interests, isLoading } = useQuery(
    'my-interests',
    () => interestAPI.getInterests()
  );

  const myInterests = interests?.data || [];

  if (isLoading) {
    return <LoadingSpinner size="large" />;
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-gray-900">{myInterests.length}</div>
          <div className="text-gray-600">Properties of Interest</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {myInterests.filter(i => i.is_contacted).length}
          </div>
          <div className="text-gray-600">Contacted</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-yellow-600">
            {myInterests.filter(i => !i.is_contacted).length}
          </div>
          <div className="text-gray-600">Pending Contact</div>
        </div>
      </div>

      {/* Interest History */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Interest History</h2>
        </div>
        <div className="p-6">
          {myInterests.length === 0 ? (
            <div className="text-center py-8">
              <HeartIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No interests yet</h3>
              <p className="text-gray-600 mb-4">
                Browse properties and express interest to get started.
              </p>
              <Link to="/" className="btn-primary">
                Browse Properties
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myInterests.map((interest) => (
                <div key={interest.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{interest.listing_title}</h3>
                    <p className="text-gray-600 text-sm">
                      Interested on {new Date(interest.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      interest.is_contacted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {interest.is_contacted ? 'Contacted' : 'Pending'}
                    </span>
                    <Link
                      to={`/listings/${interest.listing}`}
                      className="text-zillow-blue hover:text-blue-700"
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
    </div>
  );
};

// Admin Dashboard Component (basic version)
const AdminDashboard = () => {
  const { data: pendingListings, isLoading } = useQuery(
    'pending-listings',
    () => listingsAPI.getPendingListings()
  );

  const pending = pendingListings?.data || [];

  if (isLoading) {
    return <LoadingSpinner size="large" />;
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-yellow-600">{pending.length}</div>
          <div className="text-gray-600">Pending Approvals</div>
        </div>
      </div>

      {/* Pending Listings */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Pending Listings</h2>
        </div>
        <div className="p-6">
          {pending.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
              <p className="text-gray-600">No listings pending approval.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map((listing) => (
                <div key={listing.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{listing.title}</h3>
                    <p className="text-gray-600">${listing.price?.toLocaleString()}</p>
                    <p className="text-gray-500 text-sm">
                      by {listing.wholesaler?.first_name} {listing.wholesaler?.last_name}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                      <ClockIcon className="w-3 h-3 inline mr-1" />
                      Pending
                    </span>
                    <Link
                      to={`/listings/${listing.id}`}
                      className="text-zillow-blue hover:text-blue-700"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;