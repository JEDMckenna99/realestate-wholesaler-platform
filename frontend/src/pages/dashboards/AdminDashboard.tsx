import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { listingsAPI, usersAPI, analyticsAPI } from '../../services/api';
import { stripeService } from '../../services/stripeService';
import CreateUserModal from '../../components/modals/CreateUserModal';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { 
  CreditCardIcon,
  CurrencyDollarIcon,
  BanknotesIcon,
  ChartBarIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

interface DashboardStats {
  total_listings: number;
  approved_listings: number;
  pending_listings: number;
  total_users: number;
  total_investors: number;
  total_wholesalers: number;
  total_interests: number;
  // subscription metrics added from backend
  active_subscriptions?: number;
  monthly_recurring_revenue?: number;
  total_revenue?: number;
}

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  date_joined: string;
  phone_number?: string;
  company_name?: string;
  bio?: string;
  // subscription rollups from backend
  subscription_status?: string | null;
  subscription_active?: boolean;
  subscription_renews_on?: string | null;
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
  const [activeTab, setActiveTab] = useState<'dashboard' | 'listings' | 'users' | 'subscriptions'>('dashboard');
  
  // User Management State
  const [searchQuery, setSearchQuery] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState<'all' | 'admin' | 'wholesaler' | 'investor'>('all');
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Subscription Management State
  const [subscriptionStats, setSubscriptionStats] = useState<any>({});
  const [plans, setPlans] = useState<any[]>([]);
  const [userSubscriptions, setUserSubscriptions] = useState<any[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);

  const fetchAdminSubscriptionStats = async () => {
    try {
      const res = await api.get('/subscriptions/admin/stats/');
      setSubscriptionStats(res.data || {});
    } catch (e) {
      console.error('Error fetching admin subscription stats:', e);
    }
  };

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

      // Fetch subscription data
      try {
        const plansData = await stripeService.getPlans();
        setPlans(plansData);
        
        // Mock subscription stats for now
        const mockSubscriptionStats = {
          total_revenue: 2500,
          active_subscriptions: 10,
          monthly_recurring_revenue: 2500,
          churn_rate: 5
        };
        
        setSubscriptionStats(mockSubscriptionStats);
      } catch (error) {
        console.error('Error fetching subscription data:', error);
      }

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

  useEffect(() => {
    // Keep subscription metrics fresh on dashboard tab
    if (activeTab === 'dashboard' || activeTab === 'subscriptions') {
      fetchAdminSubscriptionStats();
    }
  }, [activeTab]);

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

  // User Management Functions
  const filteredUsers = users.filter(user => {
    const matchesSearch = searchQuery === '' || 
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = userTypeFilter === 'all' || user.role === userTypeFilter;
    
    return matchesSearch && matchesType;
  });

  const handleCreateUser = async (userData: any) => {
    try {
      setIsCreatingUser(true);
      
      // Debug: Log the form data being sent
      console.log('Form data being sent to API:', userData);
      
      // Send all data including password_confirm for backend validation
      const apiData = {
        ...userData,
        is_active: userData.is_active || true
        // is_verified: false  // Temporarily disabled until database migration
      };
      
      console.log('Final API data:', apiData);
      await usersAPI.createUser(apiData);
      
      await fetchData(); // Refresh data
      setShowCreateUserModal(false);
      alert('User created successfully!');
    } catch (error: any) {
      console.error('Error creating user:', error);
      
      // Extract detailed error messages from the server response
      let errorMessage = 'Failed to create user';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Handle field-specific validation errors
        if (typeof errorData === 'object' && !errorData.detail && !errorData.message) {
          const fieldErrors = [];
          for (const [field, messages] of Object.entries(errorData)) {
            if (Array.isArray(messages)) {
              fieldErrors.push(`${field}: ${messages.join(', ')}`);
            } else if (typeof messages === 'string') {
              fieldErrors.push(`${field}: ${messages}`);
            }
          }
          if (fieldErrors.length > 0) {
            errorMessage = 'Validation errors:\n' + fieldErrors.join('\n');
          }
        } else {
          // Handle general error messages
          errorMessage = errorData.detail || errorData.message || errorMessage;
        }
      }
      
      alert(errorMessage);
      throw error; // Re-throw so modal can handle it
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleToggleUserStatus = async (userId: number, currentStatus: boolean) => {
    try {
      console.log('Toggle user status - userId:', userId, 'currentStatus:', currentStatus, 'newStatus:', !currentStatus);
      
      const response = await usersAPI.updateUser(userId, { is_active: !currentStatus });
      console.log('Update user response:', response);
      
      await fetchData(); // Refresh data
      
      if (!currentStatus) {
        alert('User activated successfully! They now have full access to the platform.');
      } else {
        alert('User deactivated successfully! They now have unregistered user privileges (view-only access) but their data is preserved.');
      }
    } catch (error: any) {
      console.error('Error updating user status:', error);
      console.error('Error details:', error.response?.data);
      alert(error.response?.data?.detail || error.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleVerifyUser = async (userId: number, currentVerified: boolean) => {
    try {
      await usersAPI.updateUser(userId, { is_verified: !currentVerified });
      await fetchData(); // Refresh data
      alert(`User ${!currentVerified ? 'verified' : 'unverified'} successfully!`);
    } catch (error: any) {
      console.error('Error updating user verification:', error);
      alert(error.response?.data?.detail || 'Failed to update user verification. This feature requires a database update.');
    }
  };

  const handleDeleteUser = async (userId: number, username: string) => {
    if (window.confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      try {
        await usersAPI.deleteUser(userId);
        await fetchData(); // Refresh data
        alert('User deleted successfully!');
      } catch (error: any) {
        console.error('Error deleting user:', error);
        alert(error.response?.data?.detail || 'Failed to delete user');
      }
    }
  };

  const getUserBadge = (role: string) => {
    const roleClasses = {
      admin: 'bg-purple-100 text-purple-800',
      wholesaler: 'bg-blue-100 text-blue-800',
      investor: 'bg-green-100 text-green-800'
    };
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${roleClasses[role as keyof typeof roleClasses] || 'bg-gray-100 text-gray-800'}`}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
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
            <button
              onClick={() => setActiveTab('users')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              User Management
            </button>
            <button
              onClick={() => setActiveTab('subscriptions')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'subscriptions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Subscription Management
            </button>
          </nav>
        </div>

        {/* Dashboard Overview Tab */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stats Grid - Protected Admin Analytics */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-lemma-protect="critical">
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

            {/* Subscription Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <CurrencyDollarIcon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${stats?.monthly_recurring_revenue ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <CreditCardIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Subscriptions</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.active_subscriptions ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <BanknotesIcon className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${stats?.total_revenue ?? 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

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

        {/* User Management Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* User Management Header */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                 <div>
                   <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
                   <p className="text-gray-600 text-sm mt-1">Create, search, verify, and manage all platform users</p>
                 </div>
                <button
                  onClick={() => setShowCreateUserModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  + Create New User
                </button>
              </div>

              {/* Search and Filter Controls */}
              <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search users by name, username, or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="sm:w-48">
                  <select
                    value={userTypeFilter}
                    onChange={(e) => setUserTypeFilter(e.target.value as 'all' | 'admin' | 'wholesaler' | 'investor')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All User Types</option>
                    <option value="admin">Admins</option>
                    <option value="wholesaler">Wholesalers</option>
                    <option value="investor">Investors</option>
                  </select>
                </div>
              </div>

              {/* User Stats */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-bold text-gray-900">{users.length}</div>
                  <div className="text-sm text-gray-600">Total Users</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-900">{users.filter(u => u.role === 'admin').length}</div>
                  <div className="text-sm text-purple-600">Admins</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-900">{users.filter(u => u.role === 'wholesaler').length}</div>
                  <div className="text-sm text-blue-600">Wholesalers</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-900">{users.filter(u => u.role === 'investor').length}</div>
                  <div className="text-sm text-green-600">Investors</div>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Users ({filteredUsers.length})
                </h3>
              </div>
              
              {filteredUsers.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  {searchQuery || userTypeFilter !== 'all' 
                    ? 'No users match your search criteria.' 
                    : 'No users found.'}
                </div>
              ) : (
                <div className="overflow-x-auto" data-lemma-protect="critical" data-lemma-id="admin-user-table">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Subscription
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Renews
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Verified
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                  <span className="text-sm font-medium text-gray-700">
                                    {user.first_name?.charAt(0) || user.username.charAt(0)}
                                  </span>
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.first_name && user.last_name 
                                    ? `${user.first_name} ${user.last_name}` 
                                    : user.username}
                                </div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                                <div className="text-xs text-gray-400">@{user.username}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getUserBadge(user.role)}
                          </td>
                                                     <td className="px-6 py-4 whitespace-nowrap">
                             <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                               user.is_active 
                                 ? 'bg-green-100 text-green-800' 
                                 : 'bg-red-100 text-red-800'
                             }`}>
                               {user.is_active ? (
                                 <>
                                   <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                                   Active
                                 </>
                               ) : (
                                 <>
                                   <span className="w-2 h-2 bg-red-500 rounded-full mr-1"></span>
                                   Deactivated
                                 </>
                               )}
                             </span>
                           </td>
                          {/* Subscription column: hide for admin users */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            {user.role === 'admin' ? (
                              <span className="text-xs text-gray-400">—</span>
                            ) : (
                              <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                user.subscription_active
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-orange-100 text-orange-800'
                              }`}>
                                <span className={`w-2 h-2 rounded-full mr-1 ${user.subscription_active ? 'bg-emerald-500' : 'bg-orange-500'}`}></span>
                                {user.subscription_active ? 'Paid' : 'Unpaid'}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.role === 'admin' ? '—' : (user.subscription_renews_on ? new Date(user.subscription_renews_on).toLocaleDateString() : '—')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                                                         <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                               user.is_verified 
                                 ? 'bg-blue-100 text-blue-800' 
                                 : 'bg-yellow-100 text-yellow-800'
                             }`}>
                               {user.is_verified ? '✓ Verified' : '⏳ Unverified'}
                             </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(user.date_joined)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                                                             <button
                                 onClick={() => handleVerifyUser(user.id, user.is_verified)}
                                 className={`px-2 py-1 text-xs rounded ${
                                   user.is_verified
                                     ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                     : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                                 }`}
                                 title={user.is_verified ? 'Remove verification' : 'Verify user'}
                               >
                                 {user.is_verified ? 'Unverify' : 'Verify'}
                               </button>
                                                             <button
                                 onClick={() => handleToggleUserStatus(user.id, user.is_active)}
                                 className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                                   user.is_active
                                     ? 'bg-red-100 text-red-800 hover:bg-red-200 border border-red-300'
                                     : 'bg-green-100 text-green-800 hover:bg-green-200 border border-green-300'
                                 }`}
                                 title={user.is_active ? 'Deactivate user - removes access but keeps data' : 'Activate user - restores full access'}
                               >
                                 {user.is_active ? 'Deactivate' : 'Activate'}
                               </button>
                              <button
                                onClick={() => handleDeleteUser(user.id, user.username)}
                                className="px-2 py-1 text-xs rounded bg-red-600 text-white hover:bg-red-700"
                                title="Delete user"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Subscription Management Tab */}
        {activeTab === 'subscriptions' && (
          <div data-lemma-protect="critical" data-lemma-id="admin-subscription-management">
            <SubscriptionManagement 
              plans={plans}
              subscriptionStats={subscriptionStats}
              userSubscriptions={userSubscriptions}
              paymentHistory={paymentHistory}
              onRefresh={fetchData}
            />
          </div>
        )}

        {/* Create User Modal */}
        <CreateUserModal
          isOpen={showCreateUserModal}
          onClose={() => setShowCreateUserModal(false)}
          onSubmit={handleCreateUser}
          isLoading={isCreatingUser}
        />
      </div>
    </div>
  );
};

// Subscription Management Component
interface SubscriptionManagementProps {
  plans: any[];
  subscriptionStats: any;
  userSubscriptions: any[];
  paymentHistory: any[];
  onRefresh: () => void;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({ 
  plans, 
  subscriptionStats, 
  userSubscriptions,
  paymentHistory,
  onRefresh 
}) => {
  const [activeSubTab, setActiveSubTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);

  const subTabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'subscriptions', name: 'User Subscriptions', icon: CreditCardIcon },
    { id: 'plans', name: 'Plans Management', icon: Cog6ToothIcon },
    { id: 'payments', name: 'Payment History', icon: BanknotesIcon },
  ];

  const handleCancelSubscription = async (subscriptionId: string) => {
    if (window.confirm('Are you sure you want to cancel this subscription?')) {
      try {
        console.log('Canceling subscription:', subscriptionId);
        alert('Subscription cancelled successfully!');
        onRefresh();
      } catch (error) {
        console.error('Error canceling subscription:', error);
        alert('Failed to cancel subscription. Please try again.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Subscription Management Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Subscription Management</h2>
        <p className="text-gray-600">Manage subscription plans, users, and billing</p>
        
        {/* Sub Tab Navigation */}
        <div className="mt-6">
          <nav className="flex space-x-8">
            {subTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeSubTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Overview Tab */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Revenue Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-50 rounded-lg p-6">
              <div className="flex items-center">
                <CurrencyDollarIcon className="w-8 h-8 text-emerald-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-emerald-600">Monthly Revenue</p>
                  <p className="text-2xl font-bold text-emerald-900">
                    ${subscriptionStats?.monthly_recurring_revenue || 0}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex items-center">
                <CreditCardIcon className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-blue-600">Active Subscriptions</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {subscriptionStats?.active_subscriptions || 0}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-6">
              <div className="flex items-center">
                <BanknotesIcon className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-purple-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-purple-900">
                    ${subscriptionStats?.total_revenue || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Button
                onClick={() => setActiveSubTab('subscriptions')}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                View Subscriptions
              </Button>
              <Button
                onClick={() => setActiveSubTab('plans')}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Manage Plans
              </Button>
              <Button
                onClick={() => setActiveSubTab('payments')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Payment History
              </Button>
              <Button
                onClick={onRefresh}
                className="bg-gray-600 hover:bg-gray-700 text-white"
              >
                Refresh Data
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* User Subscriptions Tab */}
      {activeSubTab === 'subscriptions' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">User Subscriptions</h3>
              <Button
                onClick={onRefresh}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Refresh
              </Button>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center py-8">
              <CreditCardIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Mock subscription data will be displayed here.</p>
              <p className="text-sm text-gray-400 mt-2">
                In production, this will show real user subscriptions with cancel/manage functionality.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Plans Management Tab */}
      {activeSubTab === 'plans' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Subscription Plans</h3>
              <Button
                onClick={() => alert('Plan creation feature coming soon!')}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Create New Plan
              </Button>
            </div>
          </div>
          <div className="p-6">
            {plans.length === 0 ? (
              <div className="text-center py-8">
                <Cog6ToothIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No subscription plans found.</p>
                <p className="text-sm text-gray-400 mt-2">
                  Plans will be loaded from Stripe when available.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <div key={plan.id} className="border rounded-lg p-6">
                    <div className="text-center">
                      <h5 className="text-xl font-bold text-gray-900">{plan.name}</h5>
                      <div className="mt-4">
                        <span className="text-3xl font-bold text-gray-900">
                          ${plan.price}
                        </span>
                        <span className="text-gray-600">/month</span>
                      </div>
                      {plan.description && (
                        <p className="text-gray-600 mt-2">{plan.description}</p>
                      )}
                    </div>
                    
                    <div className="mt-6 space-y-2">
                      <Button
                        onClick={() => alert('Edit plan feature coming soon!')}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Edit Plan
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payment History Tab */}
      {activeSubTab === 'payments' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Payment History</h3>
              <Button
                onClick={onRefresh}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Refresh
              </Button>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center py-8">
              <BanknotesIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Payment history will be displayed here.</p>
              <p className="text-sm text-gray-400 mt-2">
                In production, this will show real payment transactions and statuses.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
