import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { tokenManager } from './tokenManager';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance with enhanced configuration
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: AxiosRequestConfig): any => {
    const token = tokenManager.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      try {
        const refreshToken = tokenManager.getRefreshToken();
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          tokenManager.setTokens(access, refreshToken);

          // Retry original request
          original.headers.Authorization = `Bearer ${access}`;
          return api(original);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        tokenManager.clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
const authAPI = {
  login: (credentials: { username: string; password: string }) => {
    return api.post('/auth/login/', credentials);
  },

  register: (userData: {
    username: string;
    email: string;
    password: string;
    password_confirm: string;
    first_name: string;
    last_name: string;
    role: 'admin' | 'investor' | 'wholesaler';
    phone_number?: string;
    company_name?: string;
    bio?: string;
  }) => {
    return api.post('/auth/register/', userData);
  },

  logout: () => {
    const refreshToken = tokenManager.getRefreshToken();
    tokenManager.clearTokens();
    return api.post('/auth/logout/', { refresh: refreshToken });
  },

  refreshToken: (refreshToken: string) => {
    return api.post('/auth/token/refresh/', { refresh: refreshToken });
  },

  getProfile: () => {
    return api.get('/auth/profile/');
  },

  updateProfile: (data: any) => {
    return api.patch('/auth/profile/', data);
  },
};

// Listings API
const listingsAPI = {
  // Get all listings with optional filters
  getListings: (params: Record<string, any> = {}) => {
    return api.get('/listings/', { params });
  },

  // Get single listing
  getListing: (id: number | string) => {
    return api.get(`/listings/${id}/`);
  },

  // Create new listing
  createListing: (data: any) => {
    return api.post('/listings/create/', data);
  },

  // Update listing
  updateListing: (id: number | string, data: any) => {
    return api.patch(`/listings/${id}/update/`, data);
  },

  // Delete listing
  deleteListing: (id: number | string) => {
    return api.delete(`/listings/${id}/delete/`);
  },

  // Upload listing image
  uploadListingImage: (formData: FormData) => {
    return api.post('/listings/images/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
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
  approveListing: (id: number | string, status: string) => {
    return api.post(`/listings/${id}/approve/`, { status });
  },

  // Get search filters
  getSearchFilters: () => {
    return api.get('/listings/search-filters/');
  },

  // Upload listing image
  uploadImage: (formData: FormData) => {
    return api.post('/listings/images/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Interest API
const interestAPI = {
  // Express interest in a listing
  createInterest: (data: {
    listing: number;
    message?: string;
    phone_number?: string;
    preferred_contact_method?: string;
    contact_method?: 'email' | 'phone';
  }) => {
    return api.post('/listings/interest/', data);
  },

  // Get user's interests
  getInterests: () => {
    return api.get('/listings/interests/');
  },

  // Mark interest as contacted (wholesaler only)
  markInterestContacted: (id: number | string) => {
    return api.post(`/listings/interests/${id}/contacted/`);
  },
};

// Users API
const usersAPI = {
  // Get all users (admin only)
  getUsers: () => {
    return api.get('/auth/users/');
  },

  // Get single user (admin only)
  getUser: (id: number | string) => {
    return api.get(`/auth/users/${id}/`);
  },

  // Create new user (admin only)
  createUser: (userData: {
    username: string;
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: 'admin' | 'investor' | 'wholesaler';
    phone_number?: string;
    company_name?: string;
    bio?: string;
    is_active?: boolean;
    is_verified?: boolean;
  }) => {
    return api.post('/auth/users/create/', userData);
  },

  // Update user (admin only)
  updateUser: (id: number | string, data: any) => {
    return api.patch(`/auth/users/${id}/`, data);
  },

  // Delete user (admin only)
  deleteUser: (id: number | string) => {
    return api.delete(`/auth/users/${id}/`);
  },
};

// Notifications API
const notificationsAPI = {
  // Get notification preferences
  getPreferences: () => {
    return api.get('/notifications/preferences/');
  },

  // Update notification preferences
  updatePreferences: (data: any) => {
    return api.patch('/notifications/preferences/', data);
  },

  // Get notification history
  getHistory: () => {
    return api.get('/notifications/history/');
  },
};

// Deals API
const dealsAPI = {
  // Get all deals for current user
  getDeals: () => {
    return api.get('/listings/deals/');
  },

  // Create new deal
  createDeal: (data: {
    listing: number;
    investor: number;
    purchase_price: number;
    wholesaler_fee: number;
    closing_costs?: number;
    contract_date: string;
    closing_date?: string;
    notes?: string;
  }) => {
    return api.post('/listings/deals/create/', data);
  },

  // Get single deal
  getDeal: (id: number | string) => {
    return api.get(`/listings/deals/${id}/`);
  },

  // Update deal
  updateDeal: (id: number | string, data: any) => {
    return api.patch(`/listings/deals/${id}/`, data);
  },
};

// Analytics API
const analyticsAPI = {
  // Get dashboard statistics
  getDashboardStats: () => {
    return api.get('/listings/dashboard/stats/');
  },

  // Get user analytics
  getUserAnalytics: () => {
    return api.get('/listings/analytics/');
  },

  // Get admin analytics (admin only)
  getAdminAnalytics: () => {
    return api.get('/listings/admin/analytics/');
  },
};

export { authAPI, listingsAPI, interestAPI, usersAPI, notificationsAPI, dealsAPI, analyticsAPI };
export default api;