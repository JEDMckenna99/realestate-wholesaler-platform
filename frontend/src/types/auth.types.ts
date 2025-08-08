export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'investor' | 'wholesaler';
  phone_number?: string;
  company_name?: string;
  bio?: string;
  email_notifications: boolean;
  new_listings_notifications: boolean;
  price_drop_notifications: boolean;
  preferred_min_price?: number;
  preferred_max_price?: number;
  preferred_area_codes?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  role: 'investor' | 'wholesaler';
  phone_number?: string;
  company_name?: string;
  bio?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
  isAdmin: boolean;
  isWholesaler: boolean;
  isInvestor: boolean;
}