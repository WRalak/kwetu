import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProperties } from '../hooks/useProperties';
import { useAuth } from '../hooks/useAuth';
import PropertyForm from '../components/forms/PropertyForm';
import LoadingSpinner from '../components/common/LoadingSpinner';

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { property, loading, fetchProperty, updateProperty } = useProperties();
  const { isAuthenticated, user } = useAuth();
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProperty(id);
    }
  }, [id]);

  useEffect(() => {
    if (property && user) {
      setIsOwner(property.owner?._id === user._id || user.role === 'admin');
    }
  }, [property, user]);

  // Redirect if not authenticated or not owner
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (property && !isOwner) {
      navigate('/properties');
    }
  }, [isAuthenticated, isOwner, property, navigate]);

  const handleSubmit = async (propertyData) => {
    try {
      await updateProperty(id, propertyData);
      navigate(`/property/${id}`);
    } catch (error) {
      console.error('Failed to update property:', error);
    }
  };

  if (loading || !property) {
    return <LoadingSpinner />;
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to edit this property.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Edit Property</h1>
            <p className="text-gray-600 mt-2">
              Update your property details
            </p>
          </div>
          
          <PropertyForm 
            initialData={property}
            onSubmit={handleSubmit}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default EditProperty;