export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  status: number;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface SearchFilters {
  cities: string[];
  states: string[];
  property_types: Array<{
    value: string;
    label: string;
  }>;
  price_ranges: Array<{
    min: number;
    max: number;
    label: string;
  }>;
}

export interface NotificationPreference {
  id: number;
  user: number;
  new_listings: boolean;
  price_drops: boolean;
  listing_updates: boolean;
  interest_notifications: boolean;
  email_frequency: 'IMMEDIATE' | 'DAILY' | 'WEEKLY';
  max_price?: number;
  min_price?: number;
  preferred_cities: string[];
  preferred_states: string[];
  preferred_property_types: string[];
}

export interface EmailNotification {
  id: number;
  user: number;
  subject: string;
  message: string;
  sent_at: string;
  is_read: boolean;
  notification_type: 'NEW_LISTING' | 'PRICE_DROP' | 'LISTING_UPDATE' | 'INTEREST_RECEIVED';
}