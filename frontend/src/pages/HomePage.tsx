import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { BRAND, IMAGE_CONFIG, PROPERTY_TYPES } from '../utils/constants';
import { useAuth } from '../contexts/AuthContext';
import { listingsAPI, interestAPI } from '../services/api';
import InterestModal from '../components/listings/InterestModal';
import { 
  MagnifyingGlassIcon, 
  MapPinIcon, 
  HomeIcon,
  AdjustmentsHorizontalIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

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
  const { user } = useAuth();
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
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userInterests, setUserInterests] = useState<number[]>([]);
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch listings on component mount and when search params change
  useEffect(() => {
    fetchListings();
    if (user && user.role === 'investor') {
      fetchUserInterests();
    }
  }, [searchParams, user]);

  const fetchListings = async () => {
    try {
      setIsLoading(true);
      const response = await listingsAPI.getListings(searchParams);
      console.log('[DEBUG] Homepage listings FULL response:', response); // Full response debug
      console.log('[DEBUG] Homepage listings response.data:', response.data); // Debug log
      console.log('[DEBUG] Homepage listings response.data type:', typeof response.data); // Type check
      console.log('[DEBUG] Homepage listings Array.isArray(response.data):', Array.isArray(response.data)); // Array check
      console.log('[DEBUG] Homepage listings count:', response.data?.length || 0); // Debug log
      
      // Handle both array and paginated response structures
      const listings = Array.isArray(response.data) 
        ? response.data 
        : response.data?.results || response.data?.data || [];
      console.log('[DEBUG] Homepage processed listings:', listings); // Processed listings
      console.log('[DEBUG] Homepage processed listings count:', listings.length); // Processed count
      
      setListings(listings);
      setTotalCount(response.data?.count || listings.length);
      setError(null);
    } catch (err) {
      console.error('Error fetching listings:', err);
      setError('Failed to load properties');
      setListings([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserInterests = async () => {
    try {
      const response = await interestAPI.getInterests();
      console.log('[DEBUG] User interests response:', response.data); // Debug log
      // Handle both array and paginated response structures
      const interests = Array.isArray(response.data) 
        ? response.data 
        : response.data?.results || response.data?.data || [];
      const listingIds = interests.map((interest: any) => interest.listing);
      console.log('[DEBUG] User interest listing IDs:', listingIds); // Debug log
      setUserInterests(listingIds);
    } catch (err) {
      console.error('Error fetching user interests:', err);
      setUserInterests([]); // Fallback to empty array
    }
  };

  const handleInterestClick = (listing: any) => {
    if (!user) {
      // Redirect to login if not authenticated
      window.location.href = '/login';
      return;
    }
    
    if (user.role !== 'investor') {
      alert('Only investors can express interest in properties.');
      return;
    }

    setSelectedListing(listing);
    setShowInterestModal(true);
  };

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
      {/* Hero Section - Only show for non-authenticated users */}
      {!user && (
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

            {/* Search Bar for non-authenticated users */}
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
      )}

      {/* Compact Search Bar for authenticated users */}
      {user && (
        <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <form onSubmit={handleSearch}>
              <div className="flex flex-col space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                      <Input
                        type="text"
                        placeholder="Search properties, address, area/ZIP code..."
                        value={`${searchParams.keyword}${searchParams.keyword && searchParams.area_code ? ' ' : ''}${searchParams.area_code}`}
                        onChange={(e) => {
                          const value = e.target.value;
                          // Simple logic: if it contains numbers, treat as area code, otherwise as keyword
                          if (/\d/.test(value)) {
                            const parts = value.split(' ');
                            const areaCode = parts.find(part => /\d/.test(part)) || '';
                            const keyword = parts.filter(part => !/^\d+$/.test(part)).join(' ');
                            handleInputChange('keyword', keyword);
                            handleInputChange('area_code', areaCode);
                          } else {
                            handleInputChange('keyword', value);
                            handleInputChange('area_code', '');
                          }
                        }}
                        className="pl-14 h-12"
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center h-12 px-4"
                  >
                    <AdjustmentsHorizontalIcon className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="h-12 px-6"
                  >
                    Search
                  </Button>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                  <div className="pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                      {/* Min Price */}
                      <div>
                        <label htmlFor="min_price_auth" className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
                        <Input
                          type="number"
                          id="min_price_auth"
                          placeholder="Min"
                          value={searchParams.min_price}
                          onChange={(e) => handleInputChange('min_price', e.target.value)}
                        />
                      </div>
                      {/* Max Price */}
                      <div>
                        <label htmlFor="max_price_auth" className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
                        <Input
                          type="number"
                          id="max_price_auth"
                          placeholder="Max"
                          value={searchParams.max_price}
                          onChange={(e) => handleInputChange('max_price', e.target.value)}
                        />
                      </div>
                      {/* Property Type */}
                      <div>
                        <label htmlFor="property_type_auth" className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <Select
                          id="property_type_auth"
                          value={searchParams.property_type}
                          onChange={(e) => handleInputChange('property_type', e.target.value)}
                          options={[{ value: '', label: 'Any' }, ...PROPERTY_TYPES.map(type => ({ value: type.value, label: type.label }))]}
                        />
                      </div>
                      {/* Min Bedrooms */}
                      <div>
                        <label htmlFor="min_bedrooms_auth" className="block text-sm font-medium text-gray-700 mb-1">Min Beds</label>
                        <Input
                          type="number"
                          id="min_bedrooms_auth"
                          placeholder="Min"
                          value={searchParams.min_bedrooms}
                          onChange={(e) => handleInputChange('min_bedrooms', e.target.value)}
                        />
                      </div>
                      {/* Max Bedrooms */}
                      <div>
                        <label htmlFor="max_bedrooms_auth" className="block text-sm font-medium text-gray-700 mb-1">Max Beds</label>
                        <Input
                          type="number"
                          id="max_bedrooms_auth"
                          placeholder="Max"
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
                          Clear
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Listings Grid */}
      <section className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${user ? 'py-6' : 'py-12'}`}>
        {!user && (
          <h2 className="text-3xl font-elegant font-bold text-rei-black mb-8 text-center">
            Featured Properties
          </h2>
        )}
        {user && (
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-rei-black">
              Properties ({listings.length})
            </h2>
            <div className="text-sm text-gray-500">
              {listings.length} of {totalCount} properties
            </div>
          </div>
        )}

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
            <div className={`grid gap-6 ${
              user 
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' 
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8'
            }`}>
              {listings.map((listing) => (
                <PropertyCard 
                  key={listing.id} 
                  listing={listing} 
                  user={user}
                  hasInterest={userInterests.includes(listing.id)}
                  onInterestClick={() => handleInterestClick(listing)}
                />
              ))}
            </div>
            {!user && (
              <div className="text-center mt-8 text-rei-text-gray">
                Showing {listings.length} of {totalCount} properties
              </div>
            )}
          </>
        )}
      </section>

      {/* Interest Modal */}
      {showInterestModal && selectedListing && (
        <InterestModal
          isOpen={showInterestModal}
          listing={selectedListing}
          onClose={() => {
            setShowInterestModal(false);
            setSelectedListing(null);
          }}
          onSuccess={() => {
            // Update user interests
            setUserInterests([...userInterests, selectedListing.id]);
            setShowInterestModal(false);
            setSelectedListing(null);
            alert('Interest submitted successfully! The wholesaler will be notified.');
          }}
        />
      )}
    </div>
  );
};

// Property Card Component
interface PropertyCardProps {
  listing: any;
  user: any;
  hasInterest: boolean;
  onInterestClick: () => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ listing, user, hasInterest, onInterestClick }) => {
  const imageUrl = listing.images?.[0]?.image || IMAGE_CONFIG.PLACEHOLDER;

  const handleInterestClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    onInterestClick();
  };

  return (
    <div className="property-card relative">
      <Link to={`/listings/${listing.id}`} className="block">
        <div className="card overflow-hidden">
          {/* Image */}
          <div className="aspect-w-16 aspect-h-12 bg-gray-200 relative">
            <img
              src={imageUrl}
              alt={listing.title}
              className="w-full h-48 object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = IMAGE_CONFIG.PLACEHOLDER;
              }}
            />
            
            {/* Interest Button - Only show for investors */}
            {user && user.role === 'investor' && (
              <button
                onClick={handleInterestClick}
                className={`absolute top-3 right-3 p-2 rounded-full shadow-lg transition-all duration-200 ${
                  hasInterest
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'
                }`}
                title={hasInterest ? 'Interest already expressed' : 'Express interest'}
              >
                {hasInterest ? (
                  <HeartSolidIcon className="w-5 h-5" />
                ) : (
                  <HeartIcon className="w-5 h-5" />
                )}
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Basic pricing - FREE for discovery/SEO */}
            <div className="property-card-price mb-2">
              {formatPrice(listing.price)}
            </div>
            <h3 className="text-lg font-semibold text-rei-black mb-1 truncate">
              {listing.title}
            </h3>
            {/* Basic address - FREE for discovery */}
            <p className="text-sm text-rei-text-gray mb-3 truncate">
              {listing.address}
            </p>
            {/* Basic property details - FREE */}
            <div className="flex items-center text-rei-text-gray text-sm">
              <HomeIcon className="w-4 h-4 mr-1 text-rei-gold" />
              <span>{listing.bedrooms} Beds</span>
              <span className="mx-2">•</span>
              <span>{listing.bathrooms} Baths</span>
              <span className="mx-2">•</span>
              <span>{listing.square_footage} sqft</span>
            </div>
            
            {/* PREMIUM INVESTMENT ANALYSIS - PROTECTED */}
            {listing.arv && (
              <div className="mt-3 pt-3 border-t border-gray-200" data-lemma-protect="medium" data-lemma-id={`property-analysis-${listing.id}`}>
                <h4 className="text-sm font-semibold text-rei-black mb-2">🔒 Investment Analysis</h4>
                <div className="space-y-1 text-xs text-rei-text-gray">
                  <div className="flex justify-between">
                    <span>ARV:</span>
                    <span className="font-semibold">{formatPrice(listing.arv)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Repair Est:</span>
                    <span className="font-semibold">{formatPrice(listing.repair_cost || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ROI:</span>
                    <span className="font-semibold text-green-600">{listing.roi || 'N/A'}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cash Flow:</span>
                    <span className="font-semibold">${listing.monthly_cash_flow || 0}/mo</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* SELLER CONTACT INFO - HIGH PROTECTION */}
            {listing.seller_name && (
              <div className="mt-3 pt-3 border-t border-gray-200" data-lemma-protect="high" data-lemma-id={`property-seller-${listing.id}`}>
                <h4 className="text-sm font-semibold text-rei-black mb-2">🔒 Seller Contact</h4>
                <div className="text-xs text-rei-text-gray space-y-1">
                  <p><strong>Contact:</strong> {listing.seller_name}</p>
                  <p><strong>Phone:</strong> {listing.seller_phone}</p>
                  <p><strong>Motivation:</strong> {listing.seller_motivation}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default HomePage;