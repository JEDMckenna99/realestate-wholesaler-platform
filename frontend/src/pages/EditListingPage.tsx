import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { HomeIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface FormData {
  title: string;
  description: string;
  price: string;
  property_type: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  bedrooms: string;
  bathrooms: string;
  square_feet: string;
  lot_size: string;
  year_built: string;
  garage_spaces: string;
  has_pool: boolean;
  has_basement: boolean;
  is_furnished: boolean;
  estimated_repair_cost: string;
  arv: string;
  keywords: string;
}

interface Listing extends FormData {
  id: number;
  status: string;
  wholesaler: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  created_at: string;
  updated_at: string;
}

interface Errors {
  [key: string]: string | string[];
}

const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, isWholesaler } = useAuth();
  
  const [listing, setListing] = useState<Listing | null>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    price: '',
    property_type: 'single_family',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    bedrooms: '',
    bathrooms: '',
    square_feet: '',
    lot_size: '',
    year_built: '',
    garage_spaces: '',
    has_pool: false,
    has_basement: false,
    is_furnished: false,
    estimated_repair_cost: '',
    arv: '',
    keywords: '',
  });
  
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);

  // Property type options
  const propertyTypes = [
    { value: 'single_family', label: 'Single Family Home' },
    { value: 'condo', label: 'Condominium' },
    { value: 'townhouse', label: 'Townhouse' },
    { value: 'multi_family', label: 'Multi-Family' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'land', label: 'Land' },
    { value: 'other', label: 'Other' },
  ];

  // State options
  const states = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  // Helper function to convert error to string
  const getErrorString = (error: string | string[] | undefined): string | undefined => {
    if (!error) return undefined;
    return Array.isArray(error) ? error.join(', ') : error;
  };

  // Fetch listing data
  useEffect(() => {
    const fetchListing = async () => {
      if (!id) {
        setError('No listing ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await listingsAPI.getListing(id);
        const listingData = response.data;

        // Check permissions
        if (!isAdmin && (!isWholesaler || listingData.wholesaler.id !== user?.id)) {
          setError('You do not have permission to edit this listing');
          setIsLoading(false);
          return;
        }

        setListing(listingData);
        
        // Pre-populate form data
        setFormData({
          title: listingData.title || '',
          description: listingData.description || '',
          price: listingData.price?.toString() || '',
          property_type: listingData.property_type || 'single_family',
          address: listingData.address || '',
          city: listingData.city || '',
          state: listingData.state || '',
          zip_code: listingData.zip_code || '',
          bedrooms: listingData.bedrooms?.toString() || '',
          bathrooms: listingData.bathrooms?.toString() || '',
          square_feet: listingData.square_feet?.toString() || '',
          lot_size: listingData.lot_size?.toString() || '',
          year_built: listingData.year_built?.toString() || '',
          garage_spaces: listingData.garage_spaces?.toString() || '',
          has_pool: listingData.has_pool || false,
          has_basement: listingData.has_basement || false,
          is_furnished: listingData.is_furnished || false,
          estimated_repair_cost: listingData.estimated_repair_cost?.toString() || '',
          arv: listingData.arv?.toString() || '',
          keywords: listingData.keywords || '',
        });

      } catch (err: any) {
        console.error('Error fetching listing:', err);
        setError(err.response?.status === 404 ? 'Listing not found' : 'Failed to load listing');
      } finally {
        setIsLoading(false);
      }
    };

    fetchListing();
  }, [id, isAdmin, isWholesaler, user?.id]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Clear specific field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Limit to 5 images
    const limitedFiles = files.slice(0, 5);
    setSelectedImages(prev => [...prev, ...limitedFiles].slice(0, 5));

    // Generate previews
    limitedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImagePreviews(prev => [...prev, e.target!.result as string].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove image
  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) return;

    // Limit to 5 images
    const limitedFiles = imageFiles.slice(0, 5);
    setSelectedImages(prev => [...prev, ...limitedFiles].slice(0, 5));

    // Generate previews
    limitedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImagePreviews(prev => [...prev, e.target!.result as string].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !listing) return;

    setIsSubmitting(true);
    setErrors({});
    setError(null);

    try {
      // Prepare form data for submission
      const submitData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseFloat(formData.bathrooms) || 0,
        square_feet: parseInt(formData.square_feet) || null,
        lot_size: parseFloat(formData.lot_size) || null,
        year_built: parseInt(formData.year_built) || null,
        garage_spaces: parseInt(formData.garage_spaces) || 0,
        estimated_repair_cost: parseFloat(formData.estimated_repair_cost) || null,
        arv: parseFloat(formData.arv) || null,
      };

      console.log('Updating listing with data:', submitData);
      
      const response = await listingsAPI.updateListing(id, submitData);
      const updatedListing = response.data;
      
      console.log('Listing updated successfully:', updatedListing);

      // Upload images if any were selected
      if (selectedImages.length > 0) {
        try {
          for (const image of selectedImages) {
            const imageFormData = new FormData();
            imageFormData.append('listing', updatedListing.id.toString());
            imageFormData.append('image', image);
            
            await listingsAPI.uploadListingImage(imageFormData);
          }
          console.log('Images uploaded successfully');
        } catch (imageError) {
          console.error('Error uploading images:', imageError);
          // Don't fail the whole operation for image upload errors
        }
      }

      // Navigate back to dashboard
      navigate('/dashboard', { 
        state: { 
          message: 'Listing updated successfully!' 
        }
      });

    } catch (err: any) {
      console.error('Error updating listing:', err);
      
      if (err.response?.data) {
        if (typeof err.response.data === 'object') {
          setErrors(err.response.data);
        } else {
          setError(err.response.data.detail || 'Failed to update listing');
        }
      } else {
        setError('Failed to update listing. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-rei-off-white flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" color="gold" />
          <p className="mt-4 text-rei-black font-medium">Loading listing details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-rei-off-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-lg p-6 border border-rei-gold-light">
            <div className="flex items-center mb-4">
              <ExclamationTriangleIcon className="h-8 w-8 text-rei-error mr-3" />
              <h1 className="text-2xl font-elegant font-bold text-rei-black">Error</h1>
            </div>
            <p className="text-rei-error mb-6 font-medium">{error}</p>
            <Button
              onClick={() => navigate('/dashboard')}
              variant="secondary"
              size="lg"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return null;
  }

  return (
    <div className="min-h-screen bg-rei-off-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-rei-gold-light">
          {/* Header */}
          <div className="px-6 py-6 border-b border-rei-gold-light bg-gradient-to-r from-rei-black to-rei-black-light">
            <div className="flex items-center">
              <HomeIcon className="w-8 h-8 text-rei-gold mr-3" />
              <div>
                <h1 className="text-3xl font-elegant font-bold text-rei-white">Edit Listing</h1>
                <p className="text-rei-gold-light mt-1 font-medium">
                  Update property details and information
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Basic Information */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Input
                    label="Property Title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    error={getErrorString(errors.title)}
                    required
                    placeholder="e.g., Beautiful 3BR Family Home"
                  />
                </div>
                
                <Input
                  label="Price ($)"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleInputChange}
                  error={getErrorString(errors.price)}
                  required
                  placeholder="250000"
                />
                
                <Select
                  label="Property Type"
                  name="property_type"
                  value={formData.property_type}
                  onChange={handleInputChange}
                  options={propertyTypes}
                  error={getErrorString(errors.property_type)}
                  required
                />
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-rei-black mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-rei-gold-light rounded-md shadow-sm focus:outline-none focus:ring-rei-gold focus:border-rei-gold transition-colors"
                    placeholder="Describe the property, its features, and what makes it special..."
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-rei-error">{getErrorString(errors.description)}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                Location
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Input
                    label="Street Address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    error={getErrorString(errors.address)}
                    required
                    placeholder="123 Main Street"
                  />
                </div>
                
                <Input
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  error={getErrorString(errors.city)}
                  required
                  placeholder="Atlanta"
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="State"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    options={states.map(state => ({ value: state, label: state }))}
                    error={getErrorString(errors.state)}
                    required
                  />
                  
                  <Input
                    label="ZIP Code"
                    name="zip_code"
                    value={formData.zip_code}
                    onChange={handleInputChange}
                    error={getErrorString(errors.zip_code)}
                    required
                    placeholder="30309"
                  />
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                Property Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input
                  label="Bedrooms"
                  name="bedrooms"
                  type="number"
                  value={formData.bedrooms}
                  onChange={handleInputChange}
                  error={getErrorString(errors.bedrooms)}
                  placeholder="3"
                />
                
                <Input
                  label="Bathrooms"
                  name="bathrooms"
                  type="number"
                  step="0.5"
                  value={formData.bathrooms}
                  onChange={handleInputChange}
                  error={getErrorString(errors.bathrooms)}
                  placeholder="2.5"
                />
                
                <Input
                  label="Square Feet"
                  name="square_feet"
                  type="number"
                  value={formData.square_feet}
                  onChange={handleInputChange}
                  error={getErrorString(errors.square_feet)}
                  placeholder="2000"
                />
                
                <Input
                  label="Lot Size (acres)"
                  name="lot_size"
                  type="number"
                  step="0.01"
                  value={formData.lot_size}
                  onChange={handleInputChange}
                  error={getErrorString(errors.lot_size)}
                  placeholder="0.25"
                />
                
                <Input
                  label="Year Built"
                  name="year_built"
                  type="number"
                  value={formData.year_built}
                  onChange={handleInputChange}
                  error={getErrorString(errors.year_built)}
                  placeholder="1995"
                />
                
                <Input
                  label="Garage Spaces"
                  name="garage_spaces"
                  type="number"
                  value={formData.garage_spaces}
                  onChange={handleInputChange}
                  error={getErrorString(errors.garage_spaces)}
                  placeholder="2"
                />
              </div>
            </div>

            {/* Features */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                Features
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="has_pool"
                    name="has_pool"
                    checked={formData.has_pool}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-rei-gold focus:ring-rei-gold border-rei-gold-light rounded"
                  />
                  <label htmlFor="has_pool" className="ml-2 block text-sm text-rei-black font-medium">
                    Swimming Pool
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="has_basement"
                    name="has_basement"
                    checked={formData.has_basement}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-rei-gold focus:ring-rei-gold border-rei-gold-light rounded"
                  />
                  <label htmlFor="has_basement" className="ml-2 block text-sm text-rei-black font-medium">
                    Basement
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_furnished"
                    name="is_furnished"
                    checked={formData.is_furnished}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-rei-gold focus:ring-rei-gold border-rei-gold-light rounded"
                  />
                  <label htmlFor="is_furnished" className="ml-2 block text-sm text-rei-black font-medium">
                    Furnished
                  </label>
                </div>
              </div>
            </div>

            {/* Financial Information */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                Financial Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Estimated Repair Cost ($)"
                  name="estimated_repair_cost"
                  type="number"
                  value={formData.estimated_repair_cost}
                  onChange={handleInputChange}
                  error={getErrorString(errors.estimated_repair_cost)}
                  placeholder="15000"
                />
                
                <Input
                  label="After Repair Value - ARV ($)"
                  name="arv"
                  type="number"
                  value={formData.arv}
                  onChange={handleInputChange}
                  error={getErrorString(errors.arv)}
                  placeholder="300000"
                />
              </div>
            </div>

            {/* Keywords */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                SEO & Search
              </h2>
              <Input
                label="Keywords"
                name="keywords"
                value={formData.keywords}
                onChange={handleInputChange}
                error={getErrorString(errors.keywords)}
                placeholder="family home, pool, garage, updated kitchen"
                helperText="Comma-separated keywords to help investors find this property"
              />
            </div>

            {/* Images */}
            <div className="bg-rei-gold-50 rounded-lg p-6 border border-rei-gold-light">
              <h2 className="text-xl font-elegant font-bold text-rei-black mb-4 flex items-center">
                <span className="w-2 h-6 bg-rei-gold rounded mr-3"></span>
                Add New Images
              </h2>
              <div className="space-y-4">
                {/* Drag and Drop Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
                    isDragging 
                      ? 'border-rei-gold bg-rei-gold-light' 
                      : 'border-rei-gold-light hover:border-rei-gold'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    id="edit-image-upload"
                  />
                  
                  <div className="space-y-2">
                    <div className="mx-auto w-10 h-10 text-rei-gold">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="text-rei-text-gray">
                      <label htmlFor="edit-image-upload" className="cursor-pointer">
                        <span className="font-medium text-rei-gold hover:text-rei-gold-dark">
                          Click to upload
                        </span>
                        <span> or drag and drop images here</span>
                      </label>
                    </div>
                    <p className="text-xs text-rei-text-gray">
                      JPG, PNG, WebP up to 10MB each (Max 5 images)
                    </p>
                    <p className="text-xs text-rei-gold">
                      💡 Drag and drop multiple images at once
                    </p>
                  </div>
                </div>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-rei-error text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700 transition-colors shadow-md"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-rei-gold-light">
              <Button
                type="button"
                onClick={() => navigate('/dashboard')}
                variant="secondary"
                size="lg"
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="primary"
                size="lg"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <LoadingSpinner size="sm" color="white" />
                    <span className="ml-2">Updating Listing...</span>
                  </div>
                ) : (
                  'Update Listing'
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditListingPage;