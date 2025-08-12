import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listingsAPI, interestAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  MapPinIcon, 
  CalendarIcon,
  UserIcon,
  HeartIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

// Utility functions
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

interface InterestForm {
  message: string;
  phone_number: string;
  preferred_contact_method: 'email' | 'phone' | 'both';
}

const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, isInvestor } = useAuth();
  const [listing, setListing] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInterestForm, setShowInterestForm] = useState(false);
  const [isSubmittingInterest, setIsSubmittingInterest] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [interestForm, setInterestForm] = useState<InterestForm>({
    message: '',
    phone_number: '',
    preferred_contact_method: 'email'
  });

  // Fetch listing details
  const fetchListing = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await listingsAPI.getListing(id!);
      console.log('[DEBUG] ListingDetailPage response:', response);
      setListing(response.data);
    } catch (err: any) {
      console.error('Error fetching listing:', err);
      setError(err.response?.data?.detail || 'Failed to load property details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchListing();
    }
  }, [id]);

  // Get all images (main image + additional images)
  const getAllImages = () => {
    if (!listing) return [];
    const images = [];
    
    // Add main image first
    if (listing.main_image) {
      images.push({ image: listing.main_image, caption: 'Main Photo' });
    }
    
    // Add additional images
    if (listing.images && listing.images.length > 0) {
      images.push(...listing.images);
    }
    
    return images;
  };

  const allImages = getAllImages();

  // Navigation functions
  const nextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === allImages.length - 1 ? 0 : prev + 1
    );
  };

  const previousImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? allImages.length - 1 : prev - 1
    );
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const handleInterestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmittingInterest(true);
      await interestAPI.createInterest({
        listing: listing.id,
        ...interestForm
      });
      
      // Reset form and close modal
      setShowInterestForm(false);
      setInterestForm({
        message: '',
        phone_number: '',
        preferred_contact_method: 'email'
      });
      
      alert('Interest submitted successfully! The wholesaler will contact you soon.');
      
      // Refresh listing data to update interest count
      await fetchListing();
    } catch (error: any) {
      console.error('Error submitting interest:', error);
      alert(error.response?.data?.detail || 'Failed to submit interest');
    } finally {
      setIsSubmittingInterest(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h1>
          <p className="text-gray-600 mb-8">
            The property you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // Component to show for unauthenticated users
  const UnauthenticatedView = () => {
    // If no listing data available, show loading
    if (!listing) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      );
    }

    return (
    <div className="min-h-screen bg-rei-off-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center text-rei-gold hover:text-rei-gold-dark font-medium"
          >
            ← Back to listings
          </Link>
        </div>

        {/* Limited Property Preview */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-rei-gold-light">
          {/* Header */}
          <div className="px-6 py-6 border-b border-rei-gold-light bg-gradient-to-r from-rei-black to-rei-black-light">
            <div className="flex items-center">
              <div>
                <h1 className="text-3xl font-elegant font-bold text-rei-white">{listing.title}</h1>
                <p className="text-rei-gold-light mt-1 font-medium">
                  {listing.address}, {listing.city}, {listing.state}
                </p>
              </div>
            </div>
          </div>

          {/* Image with Overlay */}
          <div className="relative">
            <div className="aspect-w-16 aspect-h-9 bg-gray-200">
              <img
                src={listing.main_image || '/placeholder-house.svg'}
                alt={listing.title}
                className="w-full h-96 object-cover filter blur-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder-house.svg';
                }}
              />
            </div>
            {/* Registration Overlay */}
            <div className="absolute inset-0 bg-rei-black bg-opacity-80 flex items-center justify-center">
              <div className="text-center px-6 max-w-md">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-rei-gold rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-rei-black" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-elegant font-bold text-rei-white mb-2">
                    Premium Property Details
                  </h2>
                  <p className="text-rei-gold-light">
                    Create your free account to view complete property details, financial information, and contact the wholesaler.
                  </p>
                </div>

                <div className="space-y-3">
                  <Link
                    to="/register"
                    className="block w-full bg-rei-gold hover:bg-rei-gold-dark text-rei-black font-bold py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    Create Free Account
                  </Link>
                  <Link
                    to="/login"
                    className="block w-full border-2 border-rei-gold text-rei-gold hover:bg-rei-gold hover:text-rei-black font-bold py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Limited Information */}
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-rei-gold-50 rounded-lg">
                <div className="text-2xl font-bold text-rei-black">{listing.bedrooms || 'N/A'}</div>
                <div className="text-sm text-rei-text-gray">Bedrooms</div>
              </div>
              <div className="text-center p-3 bg-rei-gold-50 rounded-lg">
                <div className="text-2xl font-bold text-rei-black">{listing.bathrooms || 'N/A'}</div>
                <div className="text-sm text-rei-text-gray">Bathrooms</div>
              </div>
              <div className="text-center p-3 bg-rei-gold-50 rounded-lg">
                <div className="text-2xl font-bold text-rei-black">
                  {listing.square_feet ? `${listing.square_feet.toLocaleString()}` : 'N/A'}
                </div>
                <div className="text-sm text-rei-text-gray">Sq Ft</div>
              </div>
              <div className="text-center p-3 bg-rei-gold-50 rounded-lg">
                <div className="text-2xl font-bold text-rei-black">${listing.price?.toLocaleString() || 'N/A'}</div>
                <div className="text-sm text-rei-text-gray">Price</div>
              </div>
            </div>

            <div className="text-center py-6 border-t border-rei-gold-light">
              <p className="text-rei-text-gray mb-4">
                Join REI Central to access detailed property information, financial analysis, and connect with wholesalers.
              </p>
              <div className="flex justify-center space-x-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-rei-gold-light text-rei-black">
                  ✓ Free Registration
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-rei-gold-light text-rei-black">
                  ✓ Verified Properties
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-rei-gold-light text-rei-black">
                  ✓ Direct Contact
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
  };

  // If user is not authenticated, show the registration prompt
  if (!isAuthenticated) {
    return <UnauthenticatedView />;
  }

  // If no listing data, show error (this should not happen after loading/error checks above)
  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h1>
          <p className="text-gray-600 mb-8">Unable to load property details.</p>
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // Authenticated users see the full property details
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center text-zillow-blue hover:text-blue-700"
          >
            ← Back to listings
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
              {/* Main Image Display */}
              <div className="relative aspect-w-16 aspect-h-9 bg-gray-200">
                <img
                  src={allImages[currentImageIndex]?.image || '/placeholder-house.svg'}
                  alt={allImages[currentImageIndex]?.caption || listing.title}
                  className="w-full h-96 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder-house.svg';
                  }}
                />
                
                {/* Navigation Arrows - Only show if more than 1 image */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={previousImage}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition-all duration-200"
                      aria-label="Previous image"
                    >
                      <ChevronLeftIcon className="w-6 h-6" />
                    </button>
                    
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition-all duration-200"
                      aria-label="Next image"
                    >
                      <ChevronRightIcon className="w-6 h-6" />
                    </button>
                  </>
                )}
                
                {/* Image Counter */}
                {allImages.length > 1 && (
                  <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {allImages.length}
                  </div>
                )}
              </div>
              
              {/* Thumbnail Navigation - Only show if more than 1 image */}
              {allImages.length > 1 && (
                <div className="p-4">
                  <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                    {allImages.map((image: any, index: number) => (
                      <button
                        key={index}
                        onClick={() => goToImage(index)}
                        className={`relative w-full h-16 rounded overflow-hidden transition-all duration-200 ${
                          index === currentImageIndex 
                            ? 'ring-2 ring-blue-500 ring-offset-2' 
                            : 'hover:opacity-75'
                        }`}
                      >
                        <img
                          src={image.image}
                          alt={image.caption || `Property ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/placeholder-house.svg';
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {listing.title}
              </h1>

              <div className="flex items-center text-gray-600 mb-4">
                <MapPinIcon className="w-5 h-5 mr-2" />
                <span>{listing.address}, {listing.city}, {listing.state} {listing.zip_code}</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {listing.bedrooms && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{listing.bedrooms}</div>
                    <div className="text-sm text-gray-600">Bedrooms</div>
                  </div>
                )}
                {listing.bathrooms && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{listing.bathrooms}</div>
                    <div className="text-sm text-gray-600">Bathrooms</div>
                  </div>
                )}
                {listing.square_feet && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {listing.square_feet.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Sq Ft</div>
                  </div>
                )}
                {listing.lot_size && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{listing.lot_size}</div>
                    <div className="text-sm text-gray-600">Acres</div>
                  </div>
                )}
              </div>

              <div className="prose max-w-none">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{listing.description}</p>
              </div>
            </div>

            {/* Property Features */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Features</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Property Details</h4>
                  <ul className="space-y-1 text-sm text-gray-600">
                    <li>Type: {listing.property_type?.replace('_', ' ')}</li>
                    {listing.year_built && <li>Year Built: {listing.year_built}</li>}
                    {listing.garage_spaces > 0 && <li>Garage: {listing.garage_spaces} spaces</li>}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Features</h4>
                  <ul className="space-y-1 text-sm text-gray-600">
                    {listing.has_pool && <li>Swimming Pool</li>}
                    {listing.has_basement && <li>Basement</li>}
                    {listing.is_furnished && <li>Furnished</li>}
                  </ul>
                </div>
              </div>

              {listing.estimated_repair_cost && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-2">Investment Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Estimated Repair Cost:</span>
                      <span className="ml-2 font-medium">{formatPrice(listing.estimated_repair_cost)}</span>
                    </div>
                    {listing.arv && (
                      <div>
                        <span className="text-gray-600">After Repair Value (ARV):</span>
                        <span className="ml-2 font-medium">{formatPrice(listing.arv)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Price and Interest */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6 sticky top-24">
              <div className="text-3xl font-bold text-zillow-blue mb-4">
                {formatPrice(listing.price)}
              </div>

              {/* Wholesaler Info */}
              <div className="flex items-center mb-4 pb-4 border-b">
                <UserIcon className="w-8 h-8 text-gray-400 mr-3" />
                <div>
                  <div className="font-medium text-gray-900">
                    {listing.wholesaler?.first_name} {listing.wholesaler?.last_name}
                  </div>
                  <div className="text-sm text-gray-600">Wholesaler</div>
                  {listing.wholesaler?.company_name && (
                    <div className="text-sm text-gray-600">{listing.wholesaler.company_name}</div>
                  )}
                </div>
              </div>

              {/* Interest Button */}
              {isAuthenticated && isInvestor && (
                <div className="mb-4">
                  {!showInterestForm ? (
                    <button
                      onClick={() => setShowInterestForm(true)}
                      className="w-full btn-primary flex items-center justify-center"
                    >
                      <HeartIcon className="w-5 h-5 mr-2" />
                      Express Interest
                    </button>
                  ) : (
                    <form onSubmit={handleInterestSubmit} className="space-y-4">
                      <div>
                        <label className="form-label">Message</label>
                        <textarea
                          value={interestForm.message}
                          onChange={(e) => setInterestForm({...interestForm, message: e.target.value})}
                          className="form-input"
                          rows={3}
                          placeholder="Tell the wholesaler about your interest..."
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="form-label">Phone Number</label>
                        <input
                          type="tel"
                          value={interestForm.phone_number}
                          onChange={(e) => setInterestForm({...interestForm, phone_number: e.target.value})}
                          className="form-input"
                          placeholder="Your phone number"
                        />
                      </div>
                      
                      <div>
                        <label className="form-label">Preferred Contact Method</label>
                        <select
                          value={interestForm.preferred_contact_method}
                          onChange={(e) => setInterestForm({...interestForm, preferred_contact_method: e.target.value as 'email' | 'phone' | 'both'})}
                          className="form-input"
                        >
                          <option value="email">Email</option>
                          <option value="phone">Phone</option>
                          <option value="both">Both</option>
                        </select>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          type="submit"
                          disabled={isSubmittingInterest}
                          className="flex-1 btn-primary"
                        >
                          {isSubmittingInterest ? (
                            <LoadingSpinner size="sm" color="white" />
                          ) : (
                            'Submit Interest'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowInterestForm(false)}
                          className="flex-1 btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {!isAuthenticated && (
                <div className="text-center">
                  <p className="text-gray-600 mb-4">
                    Sign in to express interest in this property
                  </p>
                  <Link to="/login" className="btn-primary w-full block text-center">
                    Sign In
                  </Link>
                </div>
              )}

              {/* Property Stats */}
              <div className="pt-4 border-t text-sm text-gray-600">
                <div className="flex items-center mb-2">
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  Listed {formatDate(listing.created_at)}
                </div>
                <div className="flex items-center">
                  <HeartIcon className="w-4 h-4 mr-2" />
                  {listing.interest_count} interested investors
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetailPage;
