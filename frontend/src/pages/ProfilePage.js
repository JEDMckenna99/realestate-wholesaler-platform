import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { UserIcon, PencilIcon } from '@heroicons/react/24/outline';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone_number: user?.phone_number || '',
    company_name: user?.company_name || '',
    bio: user?.bio || '',
    email_notifications: user?.email_notifications || true,
    new_listings_notifications: user?.new_listings_notifications || false,
    preferred_min_price: user?.preferred_min_price || '',
    preferred_max_price: user?.preferred_max_price || '',
    preferred_area_codes: user?.preferred_area_codes || '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await updateProfile(formData);
    
    if (result.success) {
      setIsEditing(false);
      alert('Profile updated successfully!');
    } else {
      alert('Failed to update profile. Please try again.');
    }
    
    setLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone_number: user?.phone_number || '',
      company_name: user?.company_name || '',
      bio: user?.bio || '',
      email_notifications: user?.email_notifications || true,
      new_listings_notifications: user?.new_listings_notifications || false,
      preferred_min_price: user?.preferred_min_price || '',
      preferred_max_price: user?.preferred_max_price || '',
      preferred_area_codes: user?.preferred_area_codes || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white shadow rounded-lg">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <UserIcon className="w-8 h-8 text-gray-400 mr-3" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
                  <p className="text-gray-600">Manage your account information</p>
                </div>
              </div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-primary flex items-center"
                >
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">First Name</label>
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                    {user?.role === 'wholesaler' && (
                      <div>
                        <label className="form-label">Company Name</label>
                        <input
                          type="text"
                          name="company_name"
                          value={formData.company_name}
                          onChange={handleChange}
                          className="form-input"
                        />
                      </div>
                    )}
                  </div>
                  <div className="mt-4">
                    <label className="form-label">Bio</label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      rows={3}
                      className="form-input"
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </div>

                {/* Notification Preferences */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Preferences</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="email_notifications"
                        checked={formData.email_notifications}
                        onChange={handleChange}
                        className="rounded border-gray-300 text-zillow-blue focus:ring-zillow-blue"
                      />
                      <span className="ml-2 text-gray-700">Email notifications</span>
                    </label>
                    {user?.role === 'investor' && (
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="new_listings_notifications"
                          checked={formData.new_listings_notifications}
                          onChange={handleChange}
                          className="rounded border-gray-300 text-zillow-blue focus:ring-zillow-blue"
                        />
                        <span className="ml-2 text-gray-700">New listing alerts</span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Investment Preferences (for investors) */}
                {user?.role === 'investor' && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Investment Preferences</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Preferred Min Price</label>
                        <input
                          type="number"
                          name="preferred_min_price"
                          value={formData.preferred_min_price}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="form-label">Preferred Max Price</label>
                        <input
                          type="number"
                          name="preferred_max_price"
                          value={formData.preferred_max_price}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="1000000"
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <label className="form-label">Preferred Area Codes</label>
                      <input
                        type="text"
                        name="preferred_area_codes"
                        value={formData.preferred_area_codes}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="90210, 10001, 33101"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Comma-separated list of ZIP codes or area codes
                      </p>
                    </div>
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                  >
                    {loading ? <LoadingSpinner size="small" color="white" /> : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              /* View Mode */
              <div className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Name</label>
                      <p className="mt-1 text-gray-900">
                        {user?.first_name} {user?.last_name}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Username</label>
                      <p className="mt-1 text-gray-900">{user?.username}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="mt-1 text-gray-900">{user?.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Role</label>
                      <p className="mt-1 text-gray-900 capitalize">{user?.role}</p>
                    </div>
                    {user?.phone_number && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Phone</label>
                        <p className="mt-1 text-gray-900">{user.phone_number}</p>
                      </div>
                    )}
                    {user?.company_name && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Company</label>
                        <p className="mt-1 text-gray-900">{user.company_name}</p>
                      </div>
                    )}
                  </div>
                  {user?.bio && (
                    <div className="mt-4">
                      <label className="text-sm font-medium text-gray-500">Bio</label>
                      <p className="mt-1 text-gray-900">{user.bio}</p>
                    </div>
                  )}
                </div>

                {/* Account Details */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Account Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Member Since</label>
                      <p className="mt-1 text-gray-900">
                        {new Date(user?.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email Notifications</label>
                      <p className="mt-1 text-gray-900">
                        {user?.email_notifications ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;