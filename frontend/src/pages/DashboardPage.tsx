import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from './dashboards/AdminDashboard';
import WholesalerDashboard from './dashboards/WholesalerDashboard';
import InvestorDashboard from './dashboards/InvestorDashboard';

const DashboardPage: React.FC = () => {
  const { user, isWholesaler, isInvestor, isAdmin } = useAuth();

  // Route to the appropriate dashboard based on user role
  if (isAdmin) {
    return <AdminDashboard />;
  }
  
  if (isWholesaler) {
    return <WholesalerDashboard />;
  }
  
  if (isInvestor) {
    return <InvestorDashboard />;
  }

  // Fallback for unknown roles or no user
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Dashboard</h1>
        <p className="text-gray-600">
          {user ? `Welcome, ${user.first_name || user.email}!` : 'Please log in to access your dashboard.'}
        </p>
        {user && (
          <p className="text-sm text-gray-500 mt-2">
            Role: {user.role || 'Unknown'}
          </p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;