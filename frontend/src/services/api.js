import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Listings API
export const listingsAPI = {
  // Get all listings with optional filters
  getListings: (params = {}) => {
    return api.get('/listings/', { params });
  },

  // Get single listing
  getListing: (id) => {
    return api.get(`/listings/${id}/`);
  },

  // Create new listing
  createListing: (data) => {
    return api.post('/listings/create/', data);
  },

  // Update listing
  updateListing: (id, data) => {
    return api.patch(`/listings/${id}/update/`, data);
  },

  // Delete listing
  deleteListing: (id) => {
    return api.delete(`/listings/${id}/delete/`);
  },

  // Get user's listings
  getMyListings: () => {
    return api.get('/listings/my-listings/');
  },

  // Get pending listings (admin only)
  getPendingListings: () => {
    return api.get('/listings/pending/');
  },

  // Approve/reject listing (admin only)
  approveListing: (id, status) => {
    return api.post(`/listings/${id}/approve/`, { status });
  },

  // Get search filters
  getSearchFilters: () => {
    return api.get('/listings/search-filters/');
  },

  // Upload listing image
  uploadImage: (formData) => {
    return api.post('/listings/images/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Interest API
export const interestAPI = {
  // Express interest in a listing
  createInterest: (data) => {
    return api.post('/listings/interest/', data);
  },

  // Get user's interests
  getInterests: () => {
    return api.get('/listings/interests/');
  },
};

// Users API
export const usersAPI = {
  // Get user profile
  getProfile: () => {
    return api.get('/auth/profile/');
  },

  // Update user profile
  updateProfile: (data) => {
    return api.patch('/auth/profile/', data);
  },

  // Get all users (admin only)
  getUsers: () => {
    return api.get('/auth/users/');
  },

  // Get single user (admin only)
  getUser: (id) => {
    return api.get(`/auth/users/${id}/`);
  },

  // Update user (admin only)
  updateUser: (id, data) => {
    return api.patch(`/auth/users/${id}/`, data);
  },

  // Delete user (admin only)
  deleteUser: (id) => {
    return api.delete(`/auth/users/${id}/`);
  },
};

// Notifications API
export const notificationsAPI = {
  // Get notification preferences
  getPreferences: () => {
    return api.get('/notifications/preferences/');
  },

  // Update notification preferences
  updatePreferences: (data) => {
    return api.patch('/notifications/preferences/', data);
  },

  // Get notification history
  getHistory: () => {
    return api.get('/notifications/history/');
  },
};

// Utility functions
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getImageUrl = (imagePath) => {
  if (!imagePath) return '/placeholder-house.jpg';
  if (imagePath.startsWith('http')) return imagePath;
  return `${process.env.REACT_APP_API_URL || ''}${imagePath}`;
};

export default api;