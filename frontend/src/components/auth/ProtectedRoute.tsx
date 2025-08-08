import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: string[];
  requiredRole?: string;
  requireAuth?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  roles = [],
  requiredRole,
  requireAuth = true,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rei-off-white">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="text-rei-text-gray mt-4">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Check role-based access
  const requiredRoles = requiredRole ? [requiredRole] : roles;
  if (requiredRoles.length > 0 && user && !requiredRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rei-off-white">
        <div className="max-w-md mx-auto text-center p-8">
          <div className="w-16 h-16 bg-rei-gold-light rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-rei-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m0 0v2m0-2h2m-2 0H8m13-9a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-elegant font-bold text-rei-black mb-2">
            Access Restricted
          </h2>
          <p className="text-rei-text-gray mb-6">
            You don't have permission to access this page. This area is restricted to{' '}
            {requiredRoles.map((role, index) => (
              <span key={role}>
                {role.toLowerCase()}
                {index < requiredRoles.length - 1 && index === requiredRoles.length - 2 ? ' and ' : 
                 index < requiredRoles.length - 1 ? ', ' : ''}
              </span>
            ))} users only.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => window.history.back()}
              className="btn-secondary w-full"
            >
              Go Back
            </button>
            <Navigate to="/" replace />
          </div>
        </div>
      </div>
    );
  }

  // Render the protected content
  return <>{children}</>;
};

export default ProtectedRoute;