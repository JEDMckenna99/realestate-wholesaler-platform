import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { listingsAPI, interestAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  MapPinIcon, 
  CalendarIcon,
  UserIcon,
  HeartIcon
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
  const { user, isAuthenticated, isInvestor } = useAuth();
  const queryClient = useQueryClient();
  const [showInterestForm, setShowInterestForm] = useState(false);
  const [interestForm, setInterestForm] = useState<InterestForm>({
    message: '',
    phone_number: '',
    preferred_contact_method: 'email'
  });

  // Fetch listing details
  const { data: listingData, isLoading, error } = useQuery(
    ['listing', id],
    () => listingsAPI.getListing(id!)
  );

  // Express interest mutation
  const interestMutation = useMutation(
    (data: any) => interestAPI.createInterest(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['listing', id]);
        setShowInterestForm(false);
        setInterestForm({
          message: '',
          phone_number: '',
          preferred_contact_method: 'email'
        });
        alert('Interest submitted successfully! The wholesaler will contact you soon.');
      },
      onError: (error: any) => {
        alert(error.response?.data?.detail || 'Failed to submit interest');
      }
    }
  );

  const listing = listingData?.data;

  const handleInterestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    interestMutation.mutate({
      listing: listing.id,
      ...interestForm
    });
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
              <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                <img
                  src={listing.main_image || '/placeholder-house.jpg'}
                  alt={listing.title}
                  className="w-full h-96 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder-house.jpg';
                  }}
                />
              </div>
              
              {/* Additional Images */}
              {listing.images && listing.images.length > 1 && (
                <div className="p-4">
                  <div className="grid grid-cols-4 gap-2">
                    {listing.images.slice(1, 5).map((image: any, index: number) => (
                      <img
                        key={index}
                        src={image.image}
                        alt={`Property ${index + 2}`}
                        className="w-full h-20 object-cover rounded cursor-pointer hover:opacity-75"
                      />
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
                          disabled={interestMutation.isLoading}
                          className="flex-1 btn-primary"
                        >
                          {interestMutation.isLoading ? (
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
