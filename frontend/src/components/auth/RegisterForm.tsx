import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { RegisterData } from '../../types/auth.types';
import { validateRegistrationForm } from '../../utils/validators';
import { USER_ROLES } from '../../utils/constants';

const RegisterForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
  } = useForm<RegisterData>();

  const password = watch('password');

  const roleOptions = [
    { value: USER_ROLES.INVESTOR, label: 'Investor - I want to buy properties' },
    { value: USER_ROLES.WHOLESALER, label: 'Wholesaler - I want to sell properties' },
  ];

  const onSubmit = async (data: RegisterData) => {
    // Client-side validation
    const validationErrors = validateRegistrationForm(data);
    
    if (Object.keys(validationErrors).length > 0) {
      Object.entries(validationErrors).forEach(([field, message]) => {
        setError(field as keyof RegisterData, { message });
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await registerUser(data);
      navigate('/dashboard');
    } catch (error: any) {
      // Error is already handled by the auth context and displayed via toast
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-rei-off-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="rei-logo text-4xl mb-2">REI</div>
          <h2 className="text-3xl font-elegant font-bold text-rei-black">
            Join REI Today
          </h2>
          <p className="mt-2 text-rei-text-gray">
            Create your account and start investing
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                {...register('first_name', { required: 'First name is required' })}
                type="text"
                label="First Name"
                placeholder="John"
                error={errors.first_name?.message}
                fullWidth
                autoComplete="given-name"
              />
              <Input
                {...register('last_name', { required: 'Last name is required' })}
                type="text"
                label="Last Name"
                placeholder="Doe"
                error={errors.last_name?.message}
                fullWidth
                autoComplete="family-name"
              />
            </div>

            {/* Email */}
            <Input
              {...register('email', { required: 'Email is required' })}
              type="email"
              label="Email Address"
              placeholder="john@example.com"
              error={errors.email?.message}
              fullWidth
              autoComplete="email"
            />

            {/* Role Selection */}
            <Select
              {...register('role', { required: 'Please select your role' })}
              label="I am a..."
              placeholder="Select your role"
              options={roleOptions}
              error={errors.role?.message}
              fullWidth
            />

            {/* Password */}
            <div className="relative">
              <Input
                {...register('password', { required: 'Password is required' })}
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="Create a strong password"
                error={errors.password?.message}
                fullWidth
                autoComplete="new-password"
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-rei-text-gray hover:text-rei-gold transition-colors duration-200"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <Input
                {...register('password_confirm', { 
                  required: 'Please confirm your password',
                  validate: (value) => value === password || 'Passwords do not match'
                })}
                type={showConfirmPassword ? 'text' : 'password'}
                label="Confirm Password"
                placeholder="Confirm your password"
                error={errors.password_confirm?.message}
                fullWidth
                autoComplete="new-password"
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-rei-text-gray hover:text-rei-gold transition-colors duration-200"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-start">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              required
              className="h-4 w-4 text-rei-gold focus:ring-rei-gold border-rei-border-gray rounded mt-1"
            />
            <label htmlFor="terms" className="ml-2 block text-sm text-rei-text-gray">
              I agree to the{' '}
              <Link
                to="/terms"
                className="text-rei-gold hover:text-rei-gold-dark transition-colors duration-200"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                to="/privacy"
                className="text-rei-gold hover:text-rei-gold-dark transition-colors duration-200"
              >
                Privacy Policy
              </Link>
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
          >
            Create Account
          </Button>

          <div className="text-center">
            <span className="text-rei-text-gray">Already have an account? </span>
            <Link
              to="/login"
              className="font-medium text-rei-gold hover:text-rei-gold-dark transition-colors duration-200"
            >
              Sign in
            </Link>
          </div>
        </form>

        {/* Features */}
        <div className="mt-6 p-4 bg-rei-gold-50 rounded-lg border border-rei-gold-200">
          <h3 className="text-sm font-medium text-rei-gold-dark mb-2">
            Why Join REI?
          </h3>
          <ul className="text-xs text-rei-text-gray space-y-1">
            <li>• Access to exclusive wholesale properties</li>
            <li>• Advanced search and filtering tools</li>
            <li>• Direct communication with wholesalers</li>
            <li>• Market analysis and investment insights</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;