import React, { useEffect, useState } from 'react';
import { useProperties } from '../hooks/useProperties';
import PropertyList from '../components/property/PropertyList';
import PropertyFilters from '../components/property/PropertyFilters';
import SearchBar from '../components/common/SearchBar';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Properties = () => {
  const { properties, loading, error, filters, pagination, fetchProperties, updateFilters } = useProperties();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProperties({ ...filters, search: searchTerm, page: pagination.currentPage });
  }, [filters, searchTerm, pagination.currentPage]);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleFilterChange = (newFilters) => {
    updateFilters(newFilters);
  };

  const handlePageChange = (page) => {
    fetchProperties({ ...filters, search: searchTerm, page });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Find Your Perfect Property</h1>
          <SearchBar onSearch={handleSearch} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <PropertyFilters filters={filters} onFilterChange={handleFilterChange} />
          </div>
          <div className="lg:col-span-3">
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}
            
            <PropertyList properties={properties} />
            
            {pagination.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Properties;