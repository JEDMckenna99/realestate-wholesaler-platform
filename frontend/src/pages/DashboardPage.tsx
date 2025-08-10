import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { listingsAPI, interestAPI, dealsAPI, analyticsAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  PlusIcon, 
  HomeIcon, 
  HeartIcon,
  EyeIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const DashboardPage: React.FC = () => {
  const { user, isWholesaler, isInvestor, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.first_name || user?.email}!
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
              className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-rei-gold"
            >
              <div className="flex items-center">
                <PlusIcon className="w-8 h-8 text-rei-gold mr-4" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Add New Listing</h3>
                  <p className="text-gray-600">List a new property for investors</p>
                </div>
              </div>
            </Link>
          )}

          <Link
            to="/"
            className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-rei-gold-light"
          >
            <div className="flex items-center">
              <HomeIcon className="w-8 h-8 text-rei-gold-light mr-4" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Browse Properties</h3>
                <p className="text-gray-600">Explore available listings</p>
              </div>
            </div>
          </Link>

          <Link
            to="/profile"
            className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border-l-4 border-rei-black-light"
          >
            <div className="flex items-center">
              <EyeIcon className="w-8 h-8 text-rei-black-light mr-4" />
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
const WholesalerDashboard: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>({});
  const [propertyInterests, setPropertyInterests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [listingsResponse, statsResponse, interestsResponse] = await Promise.all([
          listingsAPI.getMyListings(),
          analyticsAPI.getDashboardStats(),
          interestAPI.getInterests()
        ]);
        
        console.log('Wholesaler listings response:', listingsResponse.data); // Debug log
        // Handle both array and paginated response structures
        const listings = Array.isArray(listingsResponse.data) 
          ? listingsResponse.data 
          : listingsResponse.data?.results || listingsResponse.data?.data || [];
        const interests = Array.isArray(interestsResponse.data) 
          ? interestsResponse.data 
          : interestsResponse.data?.results || interestsResponse.data?.data || [];
          
        setListings(listings);
        setDashboardStats(statsResponse.data || {});
        setPropertyInterests(interests);
      } catch (error) {
        console.error('Error fetching wholesaler data:', error);
        // Fallback to mock data if API fails
        setListings([]);
        setDashboardStats({});
        setPropertyInterests([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDeleteListing = async (listingId: number) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) {
      return;
    }
    
    try {
      await listingsAPI.deleteListing(listingId);
      // Refresh the listings after deletion
      setListings(listings.filter(listing => listing.id !== listingId));
      alert('Listing deleted successfully!');
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing. Please try again.');
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-gray-900">
            {dashboardStats.total_listings || listings.length}
          </div>
          <div className="text-gray-600">Total Listings</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {dashboardStats.approved_listings || (Array.isArray(listings) ? listings.filter(l => l.status === 'approved').length : 0)}
          </div>
          <div className="text-gray-600">Approved</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-yellow-600">
            {dashboardStats.pending_listings || (Array.isArray(listings) ? listings.filter(l => l.status === 'pending').length : 0)}
          </div>
          <div className="text-gray-600">Pending</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-red-600">
            {dashboardStats.rejected_listings || (Array.isArray(listings) ? listings.filter(l => l.status === 'rejected').length : 0)}
          </div>
          <div className="text-gray-600">Rejected</div>
        </div>
      </div>

      {/* Recent Listings */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Listings</h2>
        </div>
        <div className="p-6">
          {!Array.isArray(listings) || listings.length === 0 ? (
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
                      {listing.status?.charAt(0).toUpperCase() + listing.status?.slice(1) || 'Pending'}
                    </span>
                    <div className="flex space-x-2">
                      <Link
                        to={`/listings/${listing.id}/edit`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteListing(listing.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                      <Link
                        to={`/listings/${listing.id}`}
                        className="text-rei-gold hover:text-rei-gold-dark text-sm font-medium"
                      >
                        View
                      </Link>
                    </div>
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
const InvestorDashboard: React.FC = () => {
  const [myInterests, setMyInterests] = useState<any[]>([]);
  const [investorStats, setInvestorStats] = useState<any>({});
  const [myDeals, setMyDeals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [interestsResponse, statsResponse, dealsResponse] = await Promise.all([
          interestAPI.getInterests(),
          analyticsAPI.getDashboardStats(),
          dealsAPI.getDeals()
        ]);
        
        setMyInterests(interestsResponse.data);
        setInvestorStats(statsResponse.data);
        setMyDeals(dealsResponse.data);
      } catch (error) {
        console.error('Error fetching investor data:', error);
        // Fallback to empty data if API fails
        setMyInterests([]);
        setInvestorStats({});
        setMyDeals([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-gray-900">
            {investorStats.total_interests || myInterests.length}
          </div>
          <div className="text-gray-600">Properties of Interest</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {Array.isArray(myInterests) ? myInterests.filter(i => i.is_contacted).length : 0}
          </div>
          <div className="text-gray-600">Contacted</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-yellow-600">
            {Array.isArray(myInterests) ? myInterests.filter(i => !i.is_contacted).length : 0}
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
          {!Array.isArray(myInterests) || myInterests.length === 0 ? (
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
                      className="text-rei-gold hover:text-rei-gold-dark"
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
const AdminDashboard: React.FC = () => {
  const [pending, setPending] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPendingListings = async () => {
      try {
        setIsLoading(true);
        // Mock data for now - replace with actual API call when backend is connected
        const mockPending = [
          {
            id: 2,
            title: "Investment Duplex",
            price: 195000,
            wholesaler: {
              first_name: "John",
              last_name: "Smith"
            }
          }
        ];
        setTimeout(() => {
          setPending(mockPending);
          setIsLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error fetching pending listings:', error);
        setIsLoading(false);
      }
    };

    fetchPendingListings();
  }, []);

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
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
                      className="text-rei-gold hover:text-rei-gold-dark"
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