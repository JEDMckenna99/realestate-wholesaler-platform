import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'react-hot-toast';
import { tokenManager } from '../services/tokenManager';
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
        // For now, just simulate loading without API call
        setTimeout(() => {
          setState(prev => ({
            ...prev,
            user: null,
            isAuthenticated: false,
            isLoading: false,
          }));
        }, 500);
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
      
      // Mock login for demo purposes
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockUser: User = {
        id: 1,
        email: credentials.email,
        first_name: 'Demo',
        last_name: 'User',
        role: 'INVESTOR',
        is_active: true,
        date_joined: new Date().toISOString(),
      };
      
      tokenManager.setTokens('mock-access-token', 'mock-refresh-token');
      
      setState(prev => ({
        ...prev,
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }));
      
      toast.success(`Welcome back, ${mockUser.first_name}!`);
    } catch (error: any) {
      const errorMessage = 'Login failed';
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
      
      // Mock registration for demo purposes
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockUser: User = {
        id: 1,
        email: userData.email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        role: userData.role as 'INVESTOR' | 'WHOLESALER',
        is_active: true,
        date_joined: new Date().toISOString(),
      };
      
      tokenManager.setTokens('mock-access-token', 'mock-refresh-token');
      
      setState(prev => ({
        ...prev,
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }));
      
      toast.success(`Welcome to REI, ${mockUser.first_name}!`);
    } catch (error: any) {
      const errorMessage = 'Registration failed';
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
      // Mock logout
      console.log('Logging out...');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenManager.clearTokens();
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
      
      // Mock profile update
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, ...data } : null,
        isLoading: false,
        error: null,
      }));
      
      toast.success('Profile updated successfully');
    } catch (error: any) {
      const errorMessage = 'Profile update failed';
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
  const isAdmin = state.user?.role === 'ADMIN';
  const isWholesaler = state.user?.role === 'WHOLESALER';
  const isInvestor = state.user?.role === 'INVESTOR';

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