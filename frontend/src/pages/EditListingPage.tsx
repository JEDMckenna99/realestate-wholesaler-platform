import React from 'react';
import { useParams, Link } from 'react-router-dom';

const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Listing</h1>
          
          <div className="text-center py-12">
            <p className="text-lg text-gray-600 mb-4">
              Edit listing functionality is coming soon...
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Listing ID: {id}
            </p>
            
            <Link 
              to="/dashboard" 
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditListingPage;
