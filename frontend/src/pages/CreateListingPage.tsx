import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { HomeIcon } from '@heroicons/react/24/outline';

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

interface Errors {
  [key: string]: string | string[];
}

const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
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
    garage_spaces: '0',
    has_pool: false,
    has_basement: false,
    is_furnished: false,
    estimated_repair_cost: '',
    arv: '',
    keywords: '',
  });

  const [errors, setErrors] = useState<Errors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const createListing = async (data: FormData) => {
    try {
      setIsLoading(true);
      
      // Create the listing first
      const response = await listingsAPI.createListing(data);
      console.log('Listing creation response:', response.data); // Debug log
      const listingId = response.data?.id || response.data?.pk;
      
      if (!listingId) {
        throw new Error('Failed to get listing ID from response');
      }
      
      // Upload images if any are selected
      if (selectedImages.length > 0) {
        for (const image of selectedImages) {
          const imageFormData = new FormData();
          imageFormData.append('image', image);
          imageFormData.append('listing', listingId.toString());
          
          try {
            await listingsAPI.uploadListingImage(imageFormData);
          } catch (imageError) {
            console.error('Error uploading image:', imageError);
            // Continue with other images even if one fails
          }
        }
      }
      
      navigate('/dashboard');
      if (isAdmin) {
        alert('Listing created successfully! As an admin, you can approve it immediately from the Listing Management tab.');
      } else {
        alert('Listing created successfully! It will be reviewed by an admin before going live.');
      }
    } catch (error: any) {
      console.error('Error creating listing:', error);
      setErrors(error.response?.data || { general: 'Failed to create listing. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const requiredFields: (keyof FormData)[] = ['title', 'description', 'price', 'address', 'city', 'state', 'zip_code'];
    const newErrors: Errors = {};
    
    requiredFields.forEach(field => {
      if (!formData[field]) {
        newErrors[field] = 'This field is required';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    createListing(formData);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  };

  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    const newPreviewUrls = imagePreviewUrls.filter((_, i) => i !== index);
    
    // Clean up the removed URL
    URL.revokeObjectURL(imagePreviewUrls[index]);
    
    setSelectedImages(newImages);
    setImagePreviewUrls(newPreviewUrls);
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

    // Limit to 5 images total
    const newImages = [...selectedImages, ...imageFiles].slice(0, 5);
    setSelectedImages(newImages);

    // Create preview URLs
    const newPreviewUrls = newImages.map(file => URL.createObjectURL(file));
    setImagePreviewUrls(newPreviewUrls);
  };

  const processFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) return;

    // Limit to 5 images total
    const newImages = [...selectedImages, ...imageFiles].slice(0, 5);
    setSelectedImages(newImages);

    // Create preview URLs
    const newPreviewUrls = newImages.map(file => URL.createObjectURL(file));
    setImagePreviewUrls(newPreviewUrls);
  };

  const getFieldError = (fieldName: string): string => {
    const error = errors[fieldName];
    if (Array.isArray(error)) {
      return error[0];
    }
    return error || '';
  };

  const propertyTypes = [
    { value: 'single_family', label: 'Single Family Home' },
    { value: 'condo', label: 'Condominium' },
    { value: 'townhouse', label: 'Townhouse' },
    { value: 'multi_family', label: 'Multi-Family' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'land', label: 'Land' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white shadow rounded-lg">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <HomeIcon className="w-8 h-8 text-rei-gold mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-rei-black">Create New Listing</h1>
                <p className="text-rei-text-gray">Add a new property to your portfolio</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-8">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="form-label">Property Title *</label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Beautiful 3BR Home in Downtown"
                    required
                  />
                  {getFieldError('title') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('title')}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className="form-input"
                    placeholder="Describe the property, its features, condition, and investment potential..."
                    required
                  />
                  {getFieldError('description') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('description')}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Price *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">$</span>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        className="form-input pl-8"
                        placeholder="150000"
                        required
                      />
                    </div>
                    {getFieldError('price') && (
                      <p className="mt-1 text-sm text-red-600">{getFieldError('price')}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">Property Type *</label>
                    <Select
                      name="property_type"
                      value={formData.property_type}
                      onChange={handleChange}
                      options={propertyTypes}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Location</h3>
              <div className="space-y-4">
                <div>
                  <label className="form-label">Street Address *</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="123 Main Street"
                    required
                  />
                  {getFieldError('address') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Los Angeles"
                      required
                    />
                    {getFieldError('city') && (
                      <p className="mt-1 text-sm text-red-600">{getFieldError('city')}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">State *</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="CA"
                      required
                    />
                    {getFieldError('state') && (
                      <p className="mt-1 text-sm text-red-600">{getFieldError('state')}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">ZIP Code *</label>
                    <input
                      type="text"
                      name="zip_code"
                      value={formData.zip_code}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="90210"
                      required
                    />
                    {getFieldError('zip_code') && (
                      <p className="mt-1 text-sm text-red-600">{getFieldError('zip_code')}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Property Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Bedrooms</label>
                  <input
                    type="number"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleChange}
                    className="form-input"
                    min="0"
                  />
                </div>

                <div>
                  <label className="form-label">Bathrooms</label>
                  <input
                    type="number"
                    name="bathrooms"
                    value={formData.bathrooms}
                    onChange={handleChange}
                    className="form-input"
                    step="0.5"
                    min="0"
                  />
                </div>

                <div>
                  <label className="form-label">Square Feet</label>
                  <input
                    type="number"
                    name="square_feet"
                    value={formData.square_feet}
                    onChange={handleChange}
                    className="form-input"
                    min="0"
                  />
                </div>

                <div>
                  <label className="form-label">Lot Size (acres)</label>
                  <input
                    type="number"
                    name="lot_size"
                    value={formData.lot_size}
                    onChange={handleChange}
                    className="form-input"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div>
                  <label className="form-label">Year Built</label>
                  <input
                    type="number"
                    name="year_built"
                    value={formData.year_built}
                    onChange={handleChange}
                    className="form-input"
                    min="1800"
                    max={new Date().getFullYear()}
                  />
                </div>

                <div>
                  <label className="form-label">Garage Spaces</label>
                  <input
                    type="number"
                    name="garage_spaces"
                    value={formData.garage_spaces}
                    onChange={handleChange}
                    className="form-input"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Features</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="has_pool"
                    checked={formData.has_pool}
                    onChange={handleChange}
                    className="rounded border-gray-300 text-zillow-blue focus:ring-zillow-blue"
                  />
                  <span className="ml-2 text-gray-700">Swimming Pool</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="has_basement"
                    checked={formData.has_basement}
                    onChange={handleChange}
                    className="rounded border-gray-300 text-zillow-blue focus:ring-zillow-blue"
                  />
                  <span className="ml-2 text-gray-700">Basement</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="is_furnished"
                    checked={formData.is_furnished}
                    onChange={handleChange}
                    className="rounded border-gray-300 text-zillow-blue focus:ring-zillow-blue"
                  />
                  <span className="ml-2 text-gray-700">Furnished</span>
                </label>
              </div>
            </div>

            {/* Investment Details */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Investment Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Estimated Repair Cost</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                    <input
                      type="number"
                      name="estimated_repair_cost"
                      value={formData.estimated_repair_cost}
                      onChange={handleChange}
                      className="form-input pl-8"
                      placeholder="25000"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">After Repair Value (ARV)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                    <input
                      type="number"
                      name="arv"
                      value={formData.arv}
                      onChange={handleChange}
                      className="form-input pl-8"
                      placeholder="200000"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SEO */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Search Keywords</h3>
              <div>
                <label className="form-label">Keywords</label>
                <input
                  type="text"
                  name="keywords"
                  value={formData.keywords}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="investment property, fixer upper, rental property"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Comma-separated keywords to help investors find your property
                </p>
              </div>
            </div>

            {/* Property Images */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Property Images</h3>
              <div className="space-y-4">
                {/* Drag and Drop Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
                    isDragging 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    id="image-upload"
                  />
                  
                  <div className="space-y-2">
                    <div className="mx-auto w-12 h-12 text-gray-400">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="text-gray-600">
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <span className="font-medium text-blue-600 hover:text-blue-500">
                          Click to upload
                        </span>
                        <span> or drag and drop images here</span>
                      </label>
                    </div>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 10MB each (Max 5 images)
                    </p>
                    <p className="text-xs text-gray-400">
                      💡 First image will be used as the main photo
                    </p>
                  </div>
                </div>

                {/* Image Previews */}
                {imagePreviewUrls.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {imagePreviewUrls.map((url, index) => (
                      <div key={index} className="relative">
                        <img
                          src={url}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button
                type="button"
                onClick={() => navigate('/dashboard')}
                variant="secondary"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                variant="primary"
              >
                {isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Create Listing'
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateListingPage;