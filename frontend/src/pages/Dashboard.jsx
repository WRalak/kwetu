// pages/Dashboard.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import PropertySearch from '../components/PropertySearch';
import PropertyCard from '../components/PropertyCard';

const Dashboard = () => {
  const { properties, loading } = useSelector(state => state.properties);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Find Your Dream Home
          </h1>
          <p className="text-xl mb-8">
            Discover thousands of properties across East Africa
          </p>
        </div>
      </section>

      {/* Search Section */}
      <section className="container mx-auto px-4 -mt-12">
        <PropertySearch />
      </section>

      {/* Properties Section */}
      <section className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {properties.map(property => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
            
            {properties.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-gray-600">
                  No properties found matching your criteria
                </h3>
                <p className="text-gray-500 mt-2">
                  Try adjusting your search filters
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default Dashboard;