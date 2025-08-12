import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { listingsAPI, usersAPI, analyticsAPI } from '../../services/api';
import { stripeService } from '../../services/stripeService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import { 
  CheckCircleIcon, 
  XCircleIcon,
  ClockIcon,
  UsersIcon,
  HomeIcon,
  ChartBarIcon,
  CreditCardIcon,
  CurrencyDollarIcon,
  BanknotesIcon,
  ExclamationTriangleIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

const AdminDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage platform operations and approve content</p>
        </div>

        {/* Single consolidated admin interface */}
        <AdminOverview />
      </div>
    </div>
  );
};

// Admin Overview Component
const AdminOverview: React.FC = () => {
  const [pending, setPending] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [subscriptionStats, setSubscriptionStats] = useState<any>({});
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleApproveListing = async (listingId: number, status: string) => {
    console.log(`Attempting to ${status} listing ${listingId}`); // Debug log
    try {
      const response = await listingsAPI.approveListing(listingId, status);
      console.log(`${status} response:`, response.data); // Debug log
      // Refresh the data after approval/rejection
      fetchData();
      alert(`Listing ${status} successfully!`);
    } catch (error: any) {
      console.error(`Error ${status} listing:`, error);
      console.error('Error response:', error.response?.data); // Debug log
      alert(`Failed to ${status} listing. Please try again.`);
    }
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [pendingResponse, usersResponse, statsResponse] = await Promise.all([
        listingsAPI.getPendingListings(),
        usersAPI.getUsers(),
        analyticsAPI.getDashboardStats()
      ]);
      
      console.log('Admin Overview - Pending listings response:', pendingResponse.data); // Debug log
      console.log('Admin Overview - Users response:', usersResponse.data); // Debug log
      console.log('Admin Overview - Stats response:', statsResponse.data); // Debug log
      
      // Handle both array and paginated response structures
      const pendingListings = Array.isArray(pendingResponse.data) 
        ? pendingResponse.data 
        : pendingResponse.data?.results || pendingResponse.data?.data || [];
      const usersList = Array.isArray(usersResponse.data) 
        ? usersResponse.data 
        : usersResponse.data?.results || usersResponse.data?.data || [];
        
      setPending(pendingListings);
      setUsers(usersList);
      setStats(statsResponse.data || {});

      // Fetch subscription data
      try {
        const plansData = await stripeService.getPlans();
        setPlans(plansData);
        
        // Mock subscription stats for now (in real app, this would come from backend API)
        const mockSubscriptionStats = {
          total_revenue: 2500,
          active_subscriptions: 10,
          monthly_recurring_revenue: 2500,
          churn_rate: 5
        };
        
        setSubscriptionStats(mockSubscriptionStats);
      } catch (error) {
        console.error('Error fetching subscription data:', error);
        setSubscriptionStats({});
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      // Fallback to empty data if API fails
      setPending([]);
      setUsers([]);
      setStats({});
      setSubscriptionStats({});
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
  }

  const statsData = [
    {
      name: 'Pending Listings',
      value: stats.pending_listings || (Array.isArray(pending) ? pending.length : 0),
      icon: ClockIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Total Users',
      value: stats.total_users || (Array.isArray(users) ? users.length : 0),
      icon: UsersIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Active Subscriptions',
      value: subscriptionStats?.active_subscriptions || 0,
      icon: CreditCardIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      name: 'Monthly Revenue',
      value: `$${subscriptionStats?.monthly_recurring_revenue || 0}`,
      icon: CurrencyDollarIcon,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
    },
    {
      name: 'Wholesalers',
      value: stats.total_wholesalers || (Array.isArray(users) ? users.filter(u => u.role === 'wholesaler').length : 0),
      icon: HomeIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Investors',
      value: stats.total_investors || (Array.isArray(users) ? users.filter(u => u.role === 'investor').length : 0),
      icon: ChartBarIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-md ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

              {/* Pending Listings - Full Width */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Pending Listings ({pending.length})</h3>
            </div>
            <div className="p-6">
              {!Array.isArray(pending) || pending.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
                  <p className="text-gray-600">No listings pending approval.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pending.map((listing) => (
                    <div key={listing.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900">{listing.title}</h4>
                          <p className="text-2xl font-bold text-rei-gold">
                            ${listing.price?.toLocaleString()}
                          </p>
                          <p className="text-gray-600">
                            {listing.address}, {listing.city}, {listing.state} {listing.zip_code}
                          </p>
                          <p className="text-sm text-gray-500 mt-2">
                            Listed by: {listing.wholesaler?.first_name} {listing.wholesaler?.last_name}
                            {listing.wholesaler?.company_name && ` (${listing.wholesaler.company_name})`}
                          </p>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => handleApproveListing(listing.id, 'approved')}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded text-sm font-medium"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleApproveListing(listing.id, 'rejected')}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm font-medium"
                          >
                            Reject
                          </button>
                          <Link
                            to={`/listings/${listing.id}`}
                            className="bg-rei-gold hover:bg-rei-gold-dark text-white px-4 py-2 rounded text-sm font-medium"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                      
                      {/* Property Details */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                        {listing.bedrooms && (
                          <div>
                            <span className="text-gray-500">Bedrooms:</span>
                            <span className="ml-1 font-medium">{listing.bedrooms}</span>
                          </div>
                        )}
                        {listing.bathrooms && (
                          <div>
                            <span className="text-gray-500">Bathrooms:</span>
                            <span className="ml-1 font-medium">{listing.bathrooms}</span>
                          </div>
                        )}
                        {listing.square_feet && (
                          <div>
                            <span className="text-gray-500">Sq Ft:</span>
                            <span className="ml-1 font-medium">{listing.square_feet.toLocaleString()}</span>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-500">Type:</span>
                          <span className="ml-1 font-medium capitalize">{listing.property_type?.replace('_', ' ')}</span>
                        </div>
                      </div>
                      
                      {/* Description */}
                      {listing.description && (
                        <div className="text-sm text-gray-700">
                          <p className="line-clamp-2">{listing.description}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Users */}

        {/* Recent Users */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Users</h3>
          </div>
          <div className="p-6">
            {!Array.isArray(users) || users.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No users yet</p>
            ) : (
              <div className="space-y-3">
                {users.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {user.first_name} {user.last_name}
                      </h4>
                      <p className="text-sm text-gray-600 capitalize">
                        {user.role} • {user.email}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.role === 'wholesaler' ? 'bg-green-100 text-green-800' :
                      user.role === 'investor' ? 'bg-blue-100 text-blue-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Subscription Management */}
        <SubscriptionManagement 
          plans={plans}
          subscriptionStats={subscriptionStats}
          onRefresh={fetchData}
        />
      </div>
    </div>
  );
};

// Pending Listings Component
const PendingListings: React.FC = () => {
  const [pending, setPending] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchPendingListings = async () => {
    try {
      setIsLoading(true);
      const response = await listingsAPI.getPendingListings();
      console.log('Admin pending listings response:', response.data); // Debug log
      // Handle both array and paginated response structures
      const listings = Array.isArray(response.data) 
        ? response.data 
        : response.data?.results || response.data?.data || [];
      setPending(listings);
    } catch (error) {
      console.error('Error fetching pending listings:', error);
      setPending([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingListings();
  }, []);

  const handleApprove = async (id: number) => {
    if (window.confirm('Are you sure you want to approve this listing?')) {
      try {
        setIsUpdating(true);
        await listingsAPI.approveListing(id, 'approved');
        // Refresh the pending listings
        fetchPendingListings();
        alert('Listing approved successfully!');
      } catch (error) {
        console.error('Error approving listing:', error);
        alert('Failed to approve listing. Please try again.');
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleReject = async (id: number) => {
    if (window.confirm('Are you sure you want to reject this listing?')) {
      try {
        setIsUpdating(true);
        await listingsAPI.approveListing(id, 'rejected');
        // Refresh the pending listings
        fetchPendingListings();
        alert('Listing rejected successfully!');
      } catch (error) {
        console.error('Error rejecting listing:', error);
        alert('Failed to reject listing. Please try again.');
      } finally {
        setIsUpdating(false);
      }
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">Pending Listings ({pending.length})</h2>
      </div>
      <div className="p-6">
        {pending.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-600">No listings pending approval.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {pending.map((listing) => (
              <div key={listing.id} className="border rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
                    <p className="text-2xl font-bold text-zillow-blue">
                      ${listing.price?.toLocaleString()}
                    </p>
                    <p className="text-gray-600">
                      {listing.address}, {listing.city}, {listing.state} {listing.zip_code}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Listed by: {listing.wholesaler?.first_name} {listing.wholesaler?.last_name}
                      {listing.wholesaler?.company_name && ` (${listing.wholesaler.company_name})`}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleApprove(listing.id)}
                      disabled={isUpdating}
                      className="flex items-center px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircleIcon className="w-4 h-4 mr-1" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(listing.id)}
                      disabled={isUpdating}
                      className="flex items-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircleIcon className="w-4 h-4 mr-1" />
                      Reject
                    </button>
                    <Link
                      to={`/listings/${listing.id}`}
                      className="flex items-center px-3 py-2 bg-rei-gold text-white rounded-md hover:bg-rei-gold-dark"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                  {listing.bedrooms && (
                    <div>
                      <span className="text-gray-500">Bedrooms:</span>
                      <span className="ml-1 font-medium">{listing.bedrooms}</span>
                    </div>
                  )}
                  {listing.bathrooms && (
                    <div>
                      <span className="text-gray-500">Bathrooms:</span>
                      <span className="ml-1 font-medium">{listing.bathrooms}</span>
                    </div>
                  )}
                  {listing.square_feet && (
                    <div>
                      <span className="text-gray-500">Sq Ft:</span>
                      <span className="ml-1 font-medium">{listing.square_feet.toLocaleString()}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-500">Type:</span>
                    <span className="ml-1 font-medium capitalize">{listing.property_type?.replace('_', ' ')}</span>
                  </div>
                </div>
                
                <div className="text-sm text-gray-700">
                  <p className="line-clamp-3">{listing.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// User Management Component (basic version)
const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        // Mock data for now - replace with actual API call when backend is connected
        const mockUsers = [
          {
            id: 1,
            first_name: "John",
            last_name: "Smith",
            username: "johnsmith",
            email: "john@example.com",
            role: "wholesaler",
            is_active: true,
            created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // 1 week ago
          },
          {
            id: 2,
            first_name: "Jane",
            last_name: "Doe",
            username: "janedoe",
            email: "jane@example.com",
            role: "investor",
            is_active: true,
            created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
          },
          {
            id: 3,
            first_name: "Admin",
            last_name: "User",
            username: "admin",
            email: "admin@example.com",
            role: "admin",
            is_active: true,
            created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() // 1 month ago
          }
        ];
        setTimeout(() => {
          setUsers(mockUsers);
          setIsLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error fetching users:', error);
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">Users ({users.length})</h2>
      </div>
      <div className="p-6">
        <div className="overflow-x-auto">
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
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {user.first_name} {user.last_name}
                      </div>
                      <div className="text-sm text-gray-500">@{user.username}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.role === 'wholesaler' ? 'bg-green-100 text-green-800' :
                      user.role === 'investor' ? 'bg-blue-100 text-blue-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Subscription Management Component
interface SubscriptionManagementProps {
  plans: any[];
  subscriptionStats: any;
  onRefresh: () => void;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({ 
  plans, 
  subscriptionStats, 
  onRefresh 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [userSubscriptions, setUserSubscriptions] = useState<any[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'subscriptions', name: 'User Subscriptions', icon: UsersIcon },
    { id: 'plans', name: 'Plans Management', icon: Cog6ToothIcon },
    { id: 'payments', name: 'Payment History', icon: BanknotesIcon },
  ];

  const fetchSubscriptionData = async () => {
    if (activeTab === 'subscriptions' || activeTab === 'payments') {
      setIsLoading(true);
      try {
        // Mock data for now - in real app this would come from backend
        if (activeTab === 'subscriptions') {
          const mockSubscriptions = [
            {
              id: 1,
              user: { first_name: 'John', last_name: 'Smith', email: 'john@example.com' },
              plan: 'Professional',
              status: 'active',
              current_period_start: new Date(),
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              amount: 250
            },
            {
              id: 2,
              user: { first_name: 'Jane', last_name: 'Doe', email: 'jane@example.com' },
              plan: 'Professional',
              status: 'past_due',
              current_period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              current_period_end: new Date(),
              amount: 250
            }
          ];
          setUserSubscriptions(mockSubscriptions);
        } else if (activeTab === 'payments') {
          const mockPayments = [
            {
              id: 1,
              user: 'John Smith',
              amount: 250,
              status: 'succeeded',
              payment_date: new Date(),
              description: 'Monthly subscription'
            },
            {
              id: 2,
              user: 'Jane Doe',
              amount: 250,
              status: 'failed',
              payment_date: new Date(Date.now() - 24 * 60 * 60 * 1000),
              description: 'Monthly subscription'
            }
          ];
          setPaymentHistory(mockPayments);
        }
      } catch (error) {
        console.error('Error fetching subscription data:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchSubscriptionData();
  }, [activeTab]);

  const handleCancelSubscription = async (subscriptionId: string) => {
    if (window.confirm('Are you sure you want to cancel this subscription?')) {
      try {
        // In real app, call backend API to cancel subscription
        console.log('Canceling subscription:', subscriptionId);
        await fetchSubscriptionData();
        onRefresh();
      } catch (error) {
        console.error('Error canceling subscription:', error);
        alert('Failed to cancel subscription. Please try again.');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="border-b border-gray-200">
        <div className="px-6 py-4">
          <h3 className="text-lg font-medium text-gray-900">Subscription Management</h3>
          <p className="text-sm text-gray-600 mt-1">Manage subscription plans, users, and billing</p>
        </div>
        
        {/* Tab Navigation */}
        <div className="px-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-rei-gold text-rei-gold'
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

      <div className="p-6">
        {activeTab === 'overview' && (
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
            <div className="border rounded-lg p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button
                  onClick={() => setActiveTab('subscriptions')}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  View Subscriptions
                </Button>
                <Button
                  onClick={() => setActiveTab('plans')}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Manage Plans
                </Button>
                <Button
                  onClick={() => setActiveTab('payments')}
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

        {activeTab === 'subscriptions' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-lg font-medium text-gray-900">User Subscriptions</h4>
              <Button
                onClick={fetchSubscriptionData}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Refresh
              </Button>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Plan
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Period
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {userSubscriptions.map((subscription) => (
                      <tr key={subscription.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {subscription.user.first_name} {subscription.user.last_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {subscription.user.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {subscription.plan}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            subscription.status === 'active' ? 'bg-green-100 text-green-800' :
                            subscription.status === 'past_due' ? 'bg-red-100 text-red-800' :
                            subscription.status === 'canceled' ? 'bg-gray-100 text-gray-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {subscription.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(subscription.current_period_start).toLocaleDateString()} - {' '}
                          {new Date(subscription.current_period_end).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${subscription.amount}/month
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleCancelSubscription(subscription.id)}
                            className="text-red-600 hover:text-red-900 mr-4"
                          >
                            Cancel
                          </button>
                          <button className="text-blue-600 hover:text-blue-900">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'plans' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-lg font-medium text-gray-900">Subscription Plans</h4>
              <Button
                onClick={() => alert('Plan creation feature coming soon!')}
                className="bg-rei-gold hover:bg-yellow-600 text-white"
              >
                Create New Plan
              </Button>
            </div>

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
                    <Button
                      onClick={() => alert('View analytics feature coming soon!')}
                      className="w-full bg-gray-600 hover:bg-gray-700 text-white"
                    >
                      View Analytics
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-lg font-medium text-gray-900">Payment History</h4>
              <Button
                onClick={fetchSubscriptionData}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Refresh
              </Button>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paymentHistory.map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {payment.user}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${payment.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            payment.status === 'succeeded' ? 'bg-green-100 text-green-800' :
                            payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {payment.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(payment.payment_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {payment.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-900">
                            View Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;