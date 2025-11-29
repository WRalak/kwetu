import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useProperties } from '../hooks/useProperties';
import { useAuth } from '../hooks/useAuth';
import PropertyForm from '../components/forms/PropertyForm';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AddProperty = () => {
  const navigate = useNavigate();
  const { createProperty, loading } = useProperties();
  const { isAuthenticated } = useAuth();

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (propertyData) => {
    try {
      await createProperty(propertyData);
      navigate('/properties');
    } catch (error) {
      console.error('Failed to create property:', error);
    }
  };

  if (!isAuthenticated) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">List Your Property</h1>
            <p className="text-gray-600 mt-2">
              Fill in the details below to list your property for rent or sale
            </p>
          </div>
          
          <PropertyForm 
            onSubmit={handleSubmit} 
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default AddProperty;