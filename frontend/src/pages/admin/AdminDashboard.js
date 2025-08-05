import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { listingsAPI, usersAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { 
  CheckCircleIcon, 
  XCircleIcon,
  ClockIcon,
  UsersIcon,
  HomeIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const location = useLocation();

  const navigation = [
    { name: 'Overview', href: '/admin', icon: ChartBarIcon },
    { name: 'Pending Listings', href: '/admin/listings', icon: ClockIcon },
    { name: 'Users', href: '/admin/users', icon: UsersIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage platform operations and approve content</p>
        </div>

        {/* Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-zillow-blue text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="w-5 h-5 mr-2" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <Routes>
          <Route path="/" element={<AdminOverview />} />
          <Route path="/listings" element={<PendingListings />} />
          <Route path="/users" element={<UserManagement />} />
        </Routes>
      </div>
    </div>
  );
};

// Admin Overview Component
const AdminOverview = () => {
  const { data: pendingListings } = useQuery(
    'admin-pending-listings',
    () => listingsAPI.getPendingListings()
  );

  const { data: allUsers } = useQuery(
    'admin-users',
    () => usersAPI.getUsers()
  );

  const pending = pendingListings?.data || [];
  const users = allUsers?.data || [];

  const stats = [
    {
      name: 'Pending Listings',
      value: pending.length,
      icon: ClockIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Total Users',
      value: users.length,
      icon: UsersIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Wholesalers',
      value: users.filter(u => u.role === 'wholesaler').length,
      icon: HomeIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Investors',
      value: users.filter(u => u.role === 'investor').length,
      icon: ChartBarIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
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

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Pending Listings */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Pending Listings</h3>
          </div>
          <div className="p-6">
            {pending.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No pending listings</p>
            ) : (
              <div className="space-y-3">
                {pending.slice(0, 5).map((listing) => (
                  <div key={listing.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <h4 className="font-medium text-gray-900">{listing.title}</h4>
                      <p className="text-sm text-gray-600">
                        ${listing.price?.toLocaleString()} • {listing.city}, {listing.state}
                      </p>
                    </div>
                    <Link
                      to={`/listings/${listing.id}`}
                      className="text-zillow-blue hover:text-blue-700 text-sm font-medium"
                    >
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Users</h3>
          </div>
          <div className="p-6">
            {users.length === 0 ? (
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
      </div>
    </div>
  );
};

// Pending Listings Component
const PendingListings = () => {
  const queryClient = useQueryClient();
  
  const { data: pendingListings, isLoading } = useQuery(
    'admin-pending-listings',
    () => listingsAPI.getPendingListings()
  );

  const approveMutation = useMutation(
    ({ id, status }) => listingsAPI.approveListing(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-pending-listings');
        alert('Listing status updated successfully!');
      },
      onError: () => {
        alert('Failed to update listing status');
      }
    }
  );

  const handleApprove = (id) => {
    if (window.confirm('Are you sure you want to approve this listing?')) {
      approveMutation.mutate({ id, status: 'approved' });
    }
  };

  const handleReject = (id) => {
    if (window.confirm('Are you sure you want to reject this listing?')) {
      approveMutation.mutate({ id, status: 'rejected' });
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="large" />;
  }

  const pending = pendingListings?.data || [];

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
                      disabled={approveMutation.isLoading}
                      className="flex items-center px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircleIcon className="w-4 h-4 mr-1" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(listing.id)}
                      disabled={approveMutation.isLoading}
                      className="flex items-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircleIcon className="w-4 h-4 mr-1" />
                      Reject
                    </button>
                    <Link
                      to={`/listings/${listing.id}`}
                      className="flex items-center px-3 py-2 bg-zillow-blue text-white rounded-md hover:bg-blue-700"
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
const UserManagement = () => {
  const { data: allUsers, isLoading } = useQuery(
    'admin-users',
    () => usersAPI.getUsers()
  );

  if (isLoading) {
    return <LoadingSpinner size="large" />;
  }

  const users = allUsers?.data || [];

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

export default AdminDashboard;