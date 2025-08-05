import React from 'react';
import { useParams, Link } from 'react-router-dom';

const EditListingPage = () => {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Edit Listing</h1>
        <p className="text-gray-600 mb-8">
          Edit functionality for listing {id} will be implemented in the next phase.
        </p>
        <Link to="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default EditListingPage;