import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { BRAND, IMAGE_CONFIG, PRICE_RANGES, PROPERTY_TYPES } from '../utils/constants';
import { 
  MagnifyingGlassIcon, 
  MapPinIcon, 
  HomeIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

// Utility function to format price
const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const HomePage = () => {
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    area_code: '',
    min_price: '',
    max_price: '',
    property_type: '',
    min_bedrooms: '',
    max_bedrooms: '',
  });

  const [showFilters, setShowFilters] = useState(false);

  // Mock data for demo - replace with real API calls later
  const isLoading = false;
  const error = null;
  const mockListings = [
    {
      id: 1,
      title: "Beautiful Family Home",
      price: 450000,
      address: "123 Main St, Springfield, IL 62701",
      bedrooms: 4,
      bathrooms: 3,
      square_footage: 2500,
      images: [{ image: "/placeholder-house.svg" }],
      status: "approved"
    },
    {
      id: 2,
      title: "Modern Downtown Condo",
      price: 325000,
      address: "456 Oak Ave, Chicago, IL 60601",
      bedrooms: 2,
      bathrooms: 2,
      square_footage: 1200,
      images: [{ image: "/placeholder-house.svg" }],
      status: "approved"
    }
  ];
  const listingsData = { results: mockListings };

  // Mock filters data for demo
  const filtersData = {
    property_types: ['House', 'Condo', 'Townhouse'],
    price_ranges: [
      { min: 0, max: 200000, label: 'Under $200K' },
      { min: 200000, max: 400000, label: '$200K - $400K' },
      { min: 400000, max: 600000, label: '$400K - $600K' },
      { min: 600000, max: null, label: 'Over $600K' }
    ]
  };

  const listings = listingsData?.results || [];
  const totalCount = listings.length;

  const handleSearch = (e) => {
    e.preventDefault();
    // TODO: Implement real search functionality
    console.log('Searching with params:', searchParams);
  };

  const handleInputChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setSearchParams({
      keyword: '',
      area_code: '',
      min_price: '',
      max_price: '',
      property_type: '',
      min_bedrooms: '',
      max_bedrooms: '',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-rei-black to-rei-black-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-rei-gold">{BRAND.NAME}</span> - {BRAND.FULL_NAME}
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-rei-gold-light">
              {BRAND.DESCRIPTION}
            </p>
            <p className="text-lg text-gray-300 mb-8">
              {BRAND.TAGLINE}
            </p>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                    <Input
                      type="text"
                      placeholder="Search by keyword, address, or description..."
                      value={searchParams.keyword}
                      onChange={(e) => handleInputChange('keyword', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <div className="relative">
                    <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                    <Input
                      type="text"
                      placeholder="Area/ZIP code"
                      value={searchParams.area_code}
                      onChange={(e) => handleInputChange('area_code', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center"
                  >
                    <AdjustmentsHorizontalIcon className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-1"
                  >
                    Search
                  </Button>
                </div>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Property Type
                      </label>
                      <select
                        value={searchParams.property_type}
                        onChange={(e) => handleInputChange('property_type', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-zillow-blue focus:border-transparent"
                      >
                        <option value="">Any Type</option>
                        {filtersData?.data?.property_types?.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Min Price
                      </label>
                      <input
                        type="number"
                        placeholder="Min price"
                        value={searchParams.min_price}
                        onChange={(e) => handleInputChange('min_price', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-zillow-blue focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Price
                      </label>
                      <input
                        type="number"
                        placeholder="Max price"
                        value={searchParams.max_price}
                        onChange={(e) => handleInputChange('max_price', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-zillow-blue focus:border-transparent"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="w-full btn-secondary"
                      >
                        Clear Filters
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {totalCount > 0 ? `${totalCount} Properties Found` : 'Properties'}
          </h2>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-16">
            <LoadingSpinner size="large" />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-16">
            <p className="text-red-600 mb-4">Failed to load listings</p>
                            <button onClick={() => console.log('Refresh clicked')} className="btn-primary">
              Try Again
            </button>
          </div>
        )}

        {/* No Results */}
        {!isLoading && !error && listings.length === 0 && (
          <div className="text-center py-16">
            <HomeIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search criteria or check back later for new listings.
            </p>
            <button onClick={clearFilters} className="btn-primary">
              Clear Filters
            </button>
          </div>
        )}

        {/* Property Grid */}
        {!isLoading && listings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Property Card Component
const PropertyCard = ({ listing }) => {
      const imageUrl = listing.images?.[0]?.image || IMAGE_CONFIG.PLACEHOLDER;

  return (
    <Link to={`/listings/${listing.id}`} className="block property-card">
      <div className="card overflow-hidden">
        {/* Image */}
        <div className="aspect-w-16 aspect-h-12 bg-gray-200">
          <img
            src={imageUrl}
            alt={listing.title}
            className="w-full h-48 object-cover"
            onError={(e) => {
              e.target.src = IMAGE_CONFIG.PLACEHOLDER;
            }}
          />
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Price */}
          <div className="text-2xl font-bold text-zillow-blue mb-2">
            {formatPrice(listing.price)}
          </div>

          {/* Property Details */}
          <div className="flex items-center text-gray-600 text-sm mb-2">
            {listing.bedrooms && (
              <span className="mr-4">{listing.bedrooms} bed</span>
            )}
            {listing.bathrooms && (
              <span className="mr-4">{listing.bathrooms} bath</span>
            )}
            {listing.square_feet && (
              <span>{listing.square_feet.toLocaleString()} sqft</span>
            )}
          </div>

          {/* Address */}
          <div className="flex items-center text-gray-700 mb-2">
            <MapPinIcon className="w-4 h-4 mr-1" />
            <span className="text-sm truncate">
              {listing.address}, {listing.city}, {listing.state}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
            {listing.title}
          </h3>

          {/* Property Type */}
          <div className="text-xs text-gray-500 uppercase tracking-wide">
            {listing.property_type?.replace('_', ' ')}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HomePage;