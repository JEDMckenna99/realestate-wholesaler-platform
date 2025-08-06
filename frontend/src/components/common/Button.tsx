import React, { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import LoadingSpinner from './LoadingSpinner';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center';

  const variantClasses = {
    primary: 'bg-rei-gold hover:bg-rei-gold-dark text-rei-black focus:ring-rei-gold shadow-gold hover:shadow-gold-lg',
    secondary: 'bg-rei-black hover:bg-rei-black-light text-rei-white focus:ring-rei-black',
    outline: 'border-2 border-rei-gold text-rei-gold hover:bg-rei-gold hover:text-rei-black focus:ring-rei-gold bg-transparent',
    danger: 'bg-rei-error hover:bg-red-700 text-white focus:ring-rei-error',
    ghost: 'text-rei-text-gray hover:text-rei-gold hover:bg-rei-gold-50 focus:ring-rei-gold bg-transparent',
  };

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        widthClass,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <LoadingSpinner 
          size="sm" 
          color={variant === 'primary' ? 'black' : variant === 'outline' ? 'gold' : 'white'} 
        />
      )}
      <span className={loading ? 'ml-2' : ''}>{children}</span>
    </button>
  );
};

export default Button;