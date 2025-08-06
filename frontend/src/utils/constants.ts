// REI Brand Constants
export const BRAND = {
  NAME: 'REI CENTRAL',
  FULL_NAME: 'Real Estate Investments Central',
  TAGLINE: 'Premium Investment Properties',
  DESCRIPTION: 'Connecting wholesalers with serious real estate investors',
  LOGO: '/logo-rei-central.svg',
} as const;

// User Roles
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  INVESTOR: 'INVESTOR',
  WHOLESALER: 'WHOLESALER',
} as const;

// Property Types
export const PROPERTY_TYPES = [
  { value: 'SINGLE_FAMILY', label: 'Single Family' },
  { value: 'MULTI_FAMILY', label: 'Multi Family' },
  { value: 'CONDO', label: 'Condo' },
  { value: 'TOWNHOUSE', label: 'Townhouse' },
  { value: 'LAND', label: 'Land' },
  { value: 'COMMERCIAL', label: 'Commercial' },
] as const;

// Listing Status
export const LISTING_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  SOLD: 'SOLD',
  REJECTED: 'REJECTED',
} as const;

// Contact Methods
export const CONTACT_METHODS = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
] as const;

// Notification Types
export const NOTIFICATION_TYPES = {
  NEW_LISTING: 'NEW_LISTING',
  PRICE_DROP: 'PRICE_DROP',
  LISTING_UPDATE: 'LISTING_UPDATE',
  INTEREST_RECEIVED: 'INTEREST_RECEIVED',
} as const;

// Email Frequencies
export const EMAIL_FREQUENCIES = [
  { value: 'IMMEDIATE', label: 'Immediate' },
  { value: 'DAILY', label: 'Daily Digest' },
  { value: 'WEEKLY', label: 'Weekly Summary' },
] as const;

// US States
export const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
] as const;

// Price Ranges for Filters
export const PRICE_RANGES = [
  { min: 0, max: 100000, label: 'Under $100K' },
  { min: 100000, max: 250000, label: '$100K - $250K' },
  { min: 250000, max: 500000, label: '$250K - $500K' },
  { min: 500000, max: 750000, label: '$500K - $750K' },
  { min: 750000, max: 1000000, label: '$750K - $1M' },
  { min: 1000000, max: 2000000, label: '$1M - $2M' },
  { min: 2000000, max: 999999999, label: 'Over $2M' },
] as const;

// Square Footage Ranges
export const SQFT_RANGES = [
  { min: 0, max: 1000, label: 'Under 1,000 sq ft' },
  { min: 1000, max: 1500, label: '1,000 - 1,500 sq ft' },
  { min: 1500, max: 2000, label: '1,500 - 2,000 sq ft' },
  { min: 2000, max: 2500, label: '2,000 - 2,500 sq ft' },
  { min: 2500, max: 3000, label: '2,500 - 3,000 sq ft' },
  { min: 3000, max: 4000, label: '3,000 - 4,000 sq ft' },
  { min: 4000, max: 999999, label: 'Over 4,000 sq ft' },
] as const;

// Bedroom Options
export const BEDROOM_OPTIONS = [
  { value: 0, label: 'Studio' },
  { value: 1, label: '1 Bedroom' },
  { value: 2, label: '2 Bedrooms' },
  { value: 3, label: '3 Bedrooms' },
  { value: 4, label: '4 Bedrooms' },
  { value: 5, label: '5+ Bedrooms' },
] as const;

// Bathroom Options
export const BATHROOM_OPTIONS = [
  { value: 1, label: '1 Bathroom' },
  { value: 1.5, label: '1.5 Bathrooms' },
  { value: 2, label: '2 Bathrooms' },
  { value: 2.5, label: '2.5 Bathrooms' },
  { value: 3, label: '3 Bathrooms' },
  { value: 3.5, label: '3.5 Bathrooms' },
  { value: 4, label: '4+ Bathrooms' },
] as const;

// Sort Options
export const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest First' },
  { value: 'created_at', label: 'Oldest First' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: 'square_footage', label: 'Size: Small to Large' },
  { value: '-square_footage', label: 'Size: Large to Small' },
] as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    LOGOUT: '/auth/logout/',
    REFRESH: '/auth/token/refresh/',
    PROFILE: '/auth/profile/',
  },
  LISTINGS: {
    LIST: '/listings/',
    DETAIL: (id: number) => `/listings/${id}/`,
    MY_LISTINGS: '/listings/my-listings/',
    PENDING: '/listings/pending/',
    APPROVE: (id: number) => `/listings/${id}/approve/`,
    IMAGES: '/listings/images/',
    INTEREST: '/listings/interest/',
    INTERESTS: '/listings/interests/',
  },
  USERS: {
    LIST: '/auth/users/',
    DETAIL: (id: number) => `/auth/users/${id}/`,
  },
  NOTIFICATIONS: {
    PREFERENCES: '/notifications/preferences/',
    HISTORY: '/notifications/history/',
  },
} as const;

// Image Configuration
export const IMAGE_CONFIG = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  PLACEHOLDER: '/placeholder-house.svg',
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  PAGE_SIZE_OPTIONS: [6, 12, 24, 48],
} as const;