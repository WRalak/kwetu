// src/components/properties/PropertyGrid.jsx
import React from 'react';
import PropertyCard from './PropertyCard';
import { SkeletonLoader } from '../common/LoadingSpinner';

const PropertyGrid = ({ 
  properties, 
  loading = false, 
  emptyMessage = "No properties found",
  emptyDescription = "Try adjusting your search criteria or browse all properties.",
  className = ""
}) => {
  if (loading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${className}`}>
        <SkeletonLoader type="card" count={8} />
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="text-gray-400 text-6xl mb-4">🏠</div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2">
          {emptyMessage}
        </h3>
        <p className="text-gray-500 max-w-md mx-auto">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${className}`}>
      {properties.map(property => (
        <PropertyCard key={property._id} property={property} />
      ))}
    </div>
  );
};

export default PropertyGrid;