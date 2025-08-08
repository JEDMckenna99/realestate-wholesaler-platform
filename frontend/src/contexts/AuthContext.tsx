import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'react-hot-toast';
import { tokenManager } from '../services/tokenManager';
import { authAPI } from '../services/api';
import { User, LoginCredentials, RegisterData, AuthContextType, AuthState } from '../types/auth.types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Load user from token on app start
  useEffect(() => {
    const loadUser = async () => {
      const token = tokenManager.getAccessToken();
      if (token) {
        try {
          // Try to fetch user profile from API to validate token
          const response = await authAPI.getProfile();
          const user = response.data;
          
          setState(prev => ({
            ...prev,
            user,
            isAuthenticated: true,
            isLoading: false,
          }));
        } catch (error) {
          console.error('Error loading user profile:', error);
          // Token is invalid, clear it
          tokenManager.clearTokens();
          localStorage.removeItem('rei_user');
          setState(prev => ({
            ...prev,
            user: null,
            isAuthenticated: false,
            isLoading: false,
          }));
        }
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
        }));
      }
    };

    loadUser();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Make real API call to Django backend
      const response = await authAPI.login(credentials);
      const { user, access, refresh } = response.data;
      
      // Store tokens
      tokenManager.setTokens(access, refresh);
      
      setState(prev => ({
        ...prev,
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }));
      
      toast.success(`Welcome back, ${user.first_name}!`);
    } catch (error: any) {
      let errorMessage = 'Login failed';
      
      if (error.response?.data) {
        // Handle specific API errors
        if (error.response.data.non_field_errors) {
          errorMessage = error.response.data.non_field_errors[0];
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        }
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Make real API call to Django backend
      const response = await authAPI.register(userData);
      const { user, access, refresh } = response.data;
      
      // Store tokens
      tokenManager.setTokens(access, refresh);
      
      setState(prev => ({
        ...prev,
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }));
      
      toast.success(`Welcome to REI, ${user.first_name}!`);
    } catch (error: any) {
      let errorMessage = 'Registration failed';
      
      if (error.response?.data) {
        // Handle specific API errors
        if (error.response.data.non_field_errors) {
          errorMessage = error.response.data.non_field_errors[0];
        } else if (error.response.data.email) {
          errorMessage = `Email: ${error.response.data.email[0]}`;
        } else if (error.response.data.username) {
          errorMessage = `Username: ${error.response.data.username[0]}`;
        } else if (error.response.data.password) {
          errorMessage = `Password: ${error.response.data.password[0]}`;
        } else if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        }
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const logout = (): void => {
    try {
      // Call API logout to invalidate refresh token
      authAPI.logout().catch(error => {
        console.error('Logout API error:', error);
        // Continue with local logout even if API call fails
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenManager.clearTokens();
      localStorage.removeItem('rei_user');
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
      toast.success('Logged out successfully');
    }
  };

  const updateProfile = async (data: Partial<User>): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Make real API call to update profile
      const response = await authAPI.updateProfile(data);
      const updatedUser = response.data;
      
      setState(prev => ({
        ...prev,
        user: updatedUser,
        isLoading: false,
        error: null,
      }));
      
      toast.success('Profile updated successfully');
    } catch (error: any) {
      let errorMessage = 'Profile update failed';
      
      if (error.response?.data) {
        // Handle specific API errors
        if (error.response.data.non_field_errors) {
          errorMessage = error.response.data.non_field_errors[0];
        } else if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        }
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const clearError = (): void => {
    setState(prev => ({
      ...prev,
      error: null,
    }));
  };

  // Role helper functions
  const isAdmin = state.user?.role === 'admin';
  const isWholesaler = state.user?.role === 'wholesaler';
  const isInvestor = state.user?.role === 'investor';

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    clearError,
    isAdmin,
    isWholesaler,
    isInvestor,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};