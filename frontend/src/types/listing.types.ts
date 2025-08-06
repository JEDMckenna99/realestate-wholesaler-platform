export interface Listing {
  id: number;
  title: string;
  description: string;
  price: number;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  bedrooms: number;
  bathrooms: number;
  square_footage: number;
  lot_size?: number;
  property_type: 'SINGLE_FAMILY' | 'MULTI_FAMILY' | 'CONDO' | 'TOWNHOUSE' | 'LAND' | 'COMMERCIAL';
  status: 'PENDING' | 'APPROVED' | 'SOLD' | 'REJECTED';
  wholesaler: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  images: ListingImage[];
  created_at: string;
  updated_at: string;
  is_featured: boolean;
}

export interface ListingImage {
  id: number;
  image: string;
  caption?: string;
  is_primary: boolean;
  order: number;
}

export interface ListingFilters {
  search?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  bathrooms?: number;
  min_sqft?: number;
  max_sqft?: number;
  property_type?: string;
  status?: string;
  ordering?: string;
}

export interface CreateListingData {
  title: string;
  description: string;
  price: number;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  bedrooms: number;
  bathrooms: number;
  square_footage: number;
  lot_size?: number;
  property_type: string;
}

export interface Interest {
  id: number;
  listing: Listing;
  investor: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  message?: string;
  contact_method: 'email' | 'phone';
  created_at: string;
}

export interface CreateInterestData {
  listing: number;
  message?: string;
  contact_method: 'email' | 'phone';
}