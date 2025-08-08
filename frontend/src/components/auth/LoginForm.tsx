import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import { LoginCredentials } from '../../types/auth.types';
import { validateLoginForm } from '../../utils/validators';

const LoginForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginCredentials>();

  const onSubmit = async (data: LoginCredentials) => {
    // Client-side validation
    const validationErrors = validateLoginForm(data.username, data.password);
    
    if (Object.keys(validationErrors).length > 0) {
      Object.entries(validationErrors).forEach(([field, message]) => {
        setError(field as keyof LoginCredentials, { message });
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (error: any) {
      // Error is already handled by the auth context and displayed via toast
      console.error('Login error:', error);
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
            Welcome Back
          </h2>
          <p className="mt-2 text-rei-text-gray">
            Sign in to your account to continue
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <Input
              {...register('username', { required: 'Username is required' })}
              type="text"
              label="Username"
              placeholder="Enter your username"
              error={errors.username?.message}
              fullWidth
              autoComplete="username"
            />

            <div className="relative">
              <Input
                {...register('password', { required: 'Password is required' })}
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="Enter your password"
                error={errors.password?.message}
                fullWidth
                autoComplete="current-password"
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
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-rei-gold focus:ring-rei-gold border-rei-border-gray rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-rei-text-gray">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <Link
                to="/forgot-password"
                className="font-medium text-rei-gold hover:text-rei-gold-dark transition-colors duration-200"
              >
                Forgot your password?
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
          >
            Sign In
          </Button>

          <div className="text-center">
            <span className="text-rei-text-gray">Don't have an account? </span>
            <Link
              to="/register"
              className="font-medium text-rei-gold hover:text-rei-gold-dark transition-colors duration-200"
            >
              Create one now
            </Link>
          </div>
        </form>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-rei-gold-50 rounded-lg border border-rei-gold-200">
          <h3 className="text-sm font-medium text-rei-gold-dark mb-2">
            Demo Credentials
          </h3>
          <div className="text-xs text-rei-text-gray space-y-1">
            <div><strong>Admin:</strong> admin@rei.com / admin123</div>
            <div><strong>Investor:</strong> investor@rei.com / investor123</div>
            <div><strong>Wholesaler:</strong> wholesaler@rei.com / wholesaler123</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;