import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { interestAPI } from '../../services/api';

interface InterestModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: {
    id: number;
    title: string;
    price: number;
    address: string;
  };
  onSuccess?: () => void;
}

const InterestModal: React.FC<InterestModalProps> = ({ isOpen, onClose, listing, onSuccess }) => {
  const [formData, setFormData] = useState({
    message: '',
    phone_number: '',
    preferred_contact_method: 'email'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await interestAPI.createInterest({
        listing: listing.id,
        message: formData.message,
        phone_number: formData.phone_number,
        preferred_contact_method: formData.preferred_contact_method
      });

      // Success - close modal and refresh data
      onClose();
      if (onSuccess) onSuccess();
      
      // Reset form
      setFormData({
        message: '',
        phone_number: '',
        preferred_contact_method: 'email'
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to express interest. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Express Interest
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-4">
            <h4 className="font-medium text-gray-900">{listing.title}</h4>
            <p className="text-sm text-gray-600">${listing.price.toLocaleString()}</p>
            <p className="text-sm text-gray-600">{listing.address}</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="preferred_contact_method" className="block text-sm font-medium text-gray-700 mb-1">
                Preferred Contact Method
              </label>
              <Select
                name="preferred_contact_method"
                value={formData.preferred_contact_method}
                onChange={handleInputChange}
                options={[
                  { value: 'email', label: 'Email' },
                  { value: 'phone', label: 'Phone' },
                  { value: 'both', label: 'Both Email and Phone' }
                ]}
              />
            </div>

            {(formData.preferred_contact_method === 'phone' || formData.preferred_contact_method === 'both') && (
              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <Input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleInputChange}
                  placeholder="(555) 123-4567"
                  required={formData.preferred_contact_method === 'phone' || formData.preferred_contact_method === 'both'}
                />
              </div>
            )}

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message (Optional)
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rei-gold focus:border-rei-gold"
                placeholder="Tell the wholesaler about your interest, timeline, or any questions..."
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isSubmitting}
                fullWidth
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                fullWidth
              >
                {isSubmitting ? 'Submitting...' : 'Express Interest'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterestModal;
