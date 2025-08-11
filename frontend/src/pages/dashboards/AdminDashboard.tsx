import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listingsAPI, usersAPI, analyticsAPI } from '../../services/api';

interface DashboardStats {
  total_listings: number;
  approved_listings: number;
  pending_listings: number;
  total_users: number;
  total_investors: number;
  total_wholesalers: number;
  total_interests: number;
}

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  date_joined: string;
}

interface Listing {
  id: number;
  title: string;
  price: number;
  address: string;
  city: string;
  state: string;
  status: string;
  wholesaler: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  created_at: string;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingListings, setPendingListings] = useState<Listing[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'listings'>('dashboard');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [statsResponse, pendingResponse, usersResponse, allListingsResponse] = await Promise.all([
        analyticsAPI.getDashboardStats(),
        listingsAPI.getPendingListings(),
        usersAPI.getUsers(),
        listingsAPI.getListings() // Get all listings for admin management
      ]);

      console.log('Admin Dashboard - Stats response:', statsResponse.data);
      console.log('Admin Dashboard - Pending listings response:', pendingResponse.data);
      console.log('Admin Dashboard - Users response:', usersResponse.data);

      setStats(statsResponse.data);
      
      const pendingData = Array.isArray(pendingResponse.data) 
        ? pendingResponse.data 
        : pendingResponse.data?.results || pendingResponse.data?.data || [];
      setPendingListings(pendingData);

      const userData = Array.isArray(usersResponse.data) 
        ? usersResponse.data 
        : usersResponse.data?.results || usersResponse.data?.data || [];
      setUsers(userData);

      const allListingsData = Array.isArray(allListingsResponse.data) 
        ? allListingsResponse.data 
        : allListingsResponse.data?.results || allListingsResponse.data?.data || [];
      setAllListings(allListingsData);

    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveListing = async (listingId: number, status: string) => {
    console.log(`Attempting to ${status} listing ${listingId}`);
    try {
      const response = await listingsAPI.approveListing(listingId, status);
      console.log(`${status} response:`, response.data);
      fetchData(); // Refresh data
      alert(`Listing ${status} successfully!`);
    } catch (error: any) {
      console.error(`Error ${status} listing:`, error);
      console.error('Error response:', error.response?.data);
      alert(`Failed to ${status} listing. Please try again.`);
    }
  };

  const handleDeleteListing = async (listingId: number) => {
    if (!window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }

    try {
      await listingsAPI.deleteListing(listingId);
      fetchData(); // Refresh data
      alert('Listing deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing. Please try again.');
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
      rejected: 'bg-red-100 text-red-800',
      sold: 'bg-blue-100 text-blue-800'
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
        <div className="text-lg text-gray-600">Loading admin dashboard...</div>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage users, listings, and platform analytics</p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Dashboard Overview
            </button>
            <button
              onClick={() => setActiveTab('listings')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'listings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Listing Management
            </button>
          </nav>
        </div>

        {/* Dashboard Overview Tab */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stats Grid */}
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
                      <p className="text-sm font-medium text-gray-600">Total Listings</p>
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
                      <p className="text-sm font-medium text-gray-600">Approved Listings</p>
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
                      <p className="text-sm font-medium text-gray-600">Pending Approval</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.pending_listings}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Users</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total_users}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* User Stats */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{stats.total_investors}</div>
                    <div className="text-sm text-gray-600 mt-1">Investors</div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{stats.total_wholesalers}</div>
                    <div className="text-sm text-gray-600 mt-1">Wholesalers</div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{stats.total_interests}</div>
                    <div className="text-sm text-gray-600 mt-1">Property Interests</div>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Pending Listings */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">Pending Listings</h2>
                  <p className="text-gray-600 text-sm mt-1">Review and approve new property listings</p>
                </div>
                <div className="p-6">
                  {pendingListings.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No pending listings</p>
                  ) : (
                    <div className="space-y-4">
                      {pendingListings.slice(0, 5).map((listing) => (
                        <div key={listing.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="font-semibold text-gray-900">{listing.title}</h3>
                              <p className="text-sm text-gray-600">{listing.address}, {listing.city}, {listing.state}</p>
                              <p className="text-lg font-bold text-green-600">{formatPrice(listing.price)}</p>
                            </div>
                            <div className="text-right text-sm text-gray-500">
                              <p>By: {listing.wholesaler.first_name} {listing.wholesaler.last_name}</p>
                              <p>{formatDate(listing.created_at)}</p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleApproveListing(listing.id, 'approved')}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleApproveListing(listing.id, 'rejected')}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Users */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">Recent Users</h2>
                  <p className="text-gray-600 text-sm mt-1">Latest user registrations</p>
                </div>
                <div className="p-6">
                  {users.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No users found</p>
                  ) : (
                    <div className="space-y-3">
                      {users.slice(0, 5).map((user) => (
                        <div key={user.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                          <div>
                            <p className="font-medium text-gray-900">{user.first_name} {user.last_name}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                              user.role === 'wholesaler' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {user.role}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">{formatDate(user.date_joined)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Listing Management Tab */}
        {activeTab === 'listings' && (
          <div className="space-y-6">
            {/* Action Header */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Listing Management</h2>
                  <p className="text-gray-600 text-sm mt-1">Create, edit, and manage all property listings</p>
                </div>
                <Link
                  to="/create-listing"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  + Create New Listing
                </Link>
              </div>
            </div>

            {/* All Listings Table */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">All Listings ({allListings.length})</h3>
                <p className="text-gray-600 text-sm mt-1">Manage all property listings across the platform</p>
              </div>
              <div className="p-6">
                {allListings.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No listings found</p>
                ) : (
                  <div className="space-y-4">
                    {allListings.map((listing) => (
                      <div key={listing.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="font-semibold text-gray-900">{listing.title}</h3>
                              {getStatusBadge(listing.status)}
                            </div>
                            <p className="text-sm text-gray-600">{listing.address}, {listing.city}, {listing.state}</p>
                            <p className="text-lg font-bold text-green-600">{formatPrice(listing.price)}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              By: {listing.wholesaler.first_name} {listing.wholesaler.last_name} | 
                              Created: {formatDate(listing.created_at)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          <Link
                            to={`/listings/${listing.id}`}
                            className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200"
                          >
                            View Details
                          </Link>
                          <Link
                            to={`/listings/${listing.id}/edit`}
                            className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200"
                          >
                            Edit
                          </Link>
                          
                          {listing.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApproveListing(listing.id, 'approved')}
                                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleApproveListing(listing.id, 'rejected')}
                                className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          
                          {listing.status === 'rejected' && (
                            <button
                              onClick={() => handleApproveListing(listing.id, 'approved')}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              Approve
                            </button>
                          )}
                          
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
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
