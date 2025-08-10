import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { BRAND, IMAGE_CONFIG, PROPERTY_TYPES } from '../utils/constants';
import { 
  MagnifyingGlassIcon, 
  MapPinIcon, 
  HomeIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

// Utility function to format price
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const HomePage: React.FC = () => {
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
    },
    {
      id: 3,
      title: "Charming Suburban House",
      price: 380000,
      address: "789 Pine Rd, Naperville, IL 60540",
      bedrooms: 3,
      bathrooms: 2,
      square_footage: 1800,
      images: [{ image: "/placeholder-house.svg" }],
      status: "approved"
    },
    {
      id: 4,
      title: "Investment Duplex",
      price: 520000,
      address: "321 Elm St, Peoria, IL 61601",
      bedrooms: 6,
      bathrooms: 4,
      square_footage: 3200,
      images: [{ image: "/placeholder-house.svg" }],
      status: "approved"
    }
  ];
  const listingsData = { results: mockListings };

  // Mock filters data for demo - TODO: Implement dynamic filters
  // const filtersData = {
  //   property_types: ['House', 'Condo', 'Townhouse'],
  //   price_ranges: [
  //     { min: 0, max: 200000, label: 'Under $200K' },
  //     { min: 200000, max: 400000, label: '$200K - $400K' },
  //     { min: 400000, max: 600000, label: '$400K - $600K' },
  //     { min: 600000, max: null, label: 'Over $600K' }
  //   ]
  // };

  const listings = listingsData?.results || [];
  const totalCount = listings.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement real search functionality
    console.log('Searching with params:', searchParams);
  };

  const handleInputChange = (field: string, value: string) => {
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
            <div className="flex items-center justify-center mb-6">
              <img 
                src={BRAND.LOGO} 
                alt="REI Central Logo" 
                className="h-20 w-20 mr-4"
              />
              <h1 className="text-4xl md:text-6xl font-bold">
                <span className="text-rei-gold">{BRAND.NAME}</span>
              </h1>
            </div>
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
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Min Price */}
                    <div>
                      <label htmlFor="min_price" className="form-label">Min Price</label>
                      <Input
                        type="number"
                        id="min_price"
                        placeholder="Min Price"
                        value={searchParams.min_price}
                        onChange={(e) => handleInputChange('min_price', e.target.value)}
                      />
                    </div>
                    {/* Max Price */}
                    <div>
                      <label htmlFor="max_price" className="form-label">Max Price</label>
                      <Input
                        type="number"
                        id="max_price"
                        placeholder="Max Price"
                        value={searchParams.max_price}
                        onChange={(e) => handleInputChange('max_price', e.target.value)}
                      />
                    </div>
                    {/* Property Type */}
                    <div>
                      <label htmlFor="property_type" className="form-label">Property Type</label>
                      <Select
                        id="property_type"
                        value={searchParams.property_type}
                        onChange={(e) => handleInputChange('property_type', e.target.value)}
                        options={[{ value: '', label: 'Any Type' }, ...PROPERTY_TYPES.map(type => ({ value: type.value, label: type.label }))]}
                      />
                    </div>
                    {/* Min Bedrooms */}
                    <div>
                      <label htmlFor="min_bedrooms" className="form-label">Min Beds</label>
                      <Input
                        type="number"
                        id="min_bedrooms"
                        placeholder="Min Beds"
                        value={searchParams.min_bedrooms}
                        onChange={(e) => handleInputChange('min_bedrooms', e.target.value)}
                      />
                    </div>
                    {/* Max Bedrooms */}
                    <div>
                      <label htmlFor="max_bedrooms" className="form-label">Max Beds</label>
                      <Input
                        type="number"
                        id="max_bedrooms"
                        placeholder="Max Beds"
                        value={searchParams.max_bedrooms}
                        onChange={(e) => handleInputChange('max_bedrooms', e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={clearFilters}
                        className="w-full"
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Listings Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-elegant font-bold text-rei-black mb-8 text-center">
          Featured Properties
        </h2>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-16">
            <LoadingSpinner size="lg" />
            <p className="text-rei-text-gray mt-4">Loading properties...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-16">
            <p className="text-red-600 mb-4">Failed to load listings</p>
            <Button onClick={() => console.log('Refresh clicked')} variant="primary">
              Try Again
            </Button>
          </div>
        )}

        {/* No Listings Found */}
        {!isLoading && !error && listings.length === 0 && (
          <div className="text-center py-16">
            <p className="text-rei-text-gray text-lg">No properties found matching your criteria.</p>
            <p className="text-rei-text-gray mt-2">Try adjusting your search filters.</p>
          </div>
        )}

        {/* Listings Grid */}
        {!isLoading && !error && listings.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {listings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
            <div className="text-center mt-8 text-rei-text-gray">
              Showing {listings.length} of {totalCount} properties
            </div>
          </>
        )}
      </section>
    </div>
  );
};

// Property Card Component
const PropertyCard: React.FC<{ listing: any }> = ({ listing }) => {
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
              (e.target as HTMLImageElement).src = IMAGE_CONFIG.PLACEHOLDER;
            }}
          />
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="property-card-price mb-2">
            {formatPrice(listing.price)}
          </div>
          <h3 className="text-lg font-semibold text-rei-black mb-1 truncate">
            {listing.title}
          </h3>
          <p className="text-sm text-rei-text-gray mb-3 truncate">
            {listing.address}
          </p>
          <div className="flex items-center text-rei-text-gray text-sm">
            <HomeIcon className="w-4 h-4 mr-1 text-rei-gold" />
            <span>{listing.bedrooms} Beds</span>
            <span className="mx-2">•</span>
            <span>{listing.bathrooms} Baths</span>
            <span className="mx-2">•</span>
            <span>{listing.square_footage} sqft</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HomePage;