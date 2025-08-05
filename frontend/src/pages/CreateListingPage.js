import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import { listingsAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { HomeIcon, PhotoIcon } from '@heroicons/react/24/outline';

const CreateListingPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    property_type: 'single_family',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    area_code: '',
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

  const [errors, setErrors] = useState({});

  const createListingMutation = useMutation(
    (data) => listingsAPI.createListing(data),
    {
      onSuccess: (response) => {
        navigate('/dashboard');
        alert('Listing created successfully! It will be reviewed by an admin before going live.');
      },
      onError: (error) => {
        setErrors(error.response?.data || {});
      }
    }
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    const requiredFields = ['title', 'description', 'price', 'address', 'city', 'state', 'zip_code'];
    const newErrors = {};
    
    requiredFields.forEach(field => {
      if (!formData[field]) {
        newErrors[field] = 'This field is required';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    createListingMutation.mutate(formData);
  };

  const getFieldError = (fieldName) => {
    const error = errors[fieldName];
    if (Array.isArray(error)) {
      return error[0];
    }
    return error;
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
              <HomeIcon className="w-8 h-8 text-zillow-blue mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Create New Listing</h1>
                <p className="text-gray-600">Add a new property to your portfolio</p>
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
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="form-input"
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
                    <select
                      name="property_type"
                      value={formData.property_type}
                      onChange={handleChange}
                      className="form-input"
                      required
                    >
                      {propertyTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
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

                <div>
                  <label className="form-label">Area Code</label>
                  <input
                    type="text"
                    name="area_code"
                    value={formData.area_code}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="90210"
                  />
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

            {/* Submit */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createListingMutation.isLoading}
                className="btn-primary"
              >
                {createListingMutation.isLoading ? (
                  <LoadingSpinner size="small" color="white" />
                ) : (
                  'Create Listing'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateListingPage;