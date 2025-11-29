// src/components/properties/PropertyFilters.jsx
import React from 'react';
import { Filter, X } from 'lucide-react';

const PropertyFilters = ({ 
  filters, 
  onFiltersChange, 
  onClearFilters,
  className = "" 
}) => {
  const propertyTypes = [
    { value: '', label: 'All Types' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House' },
    { value: 'villa', label: 'Villa' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'land', label: 'Land' },
    { value: 'office', label: 'Office' },
    { value: 'shop', label: 'Shop' }
  ];

  const priceRanges = [
    { value: '', label: 'Any Price' },
    { value: '0-500', label: 'Under $500' },
    { value: '500-1000', label: '$500 - $1,000' },
    { value: '1000-2000', label: '$1,000 - $2,000' },
    { value: '2000-5000', label: '$2,000 - $5,000' },
    { value: '5000-10000', label: '$5,000 - $10,000' },
    { value: '10000-20000', label: '$10,000 - $20,000' },
    { value: '20000-50000', label: '$20,000 - $50,000' },
    { value: '50000-100000', label: '$50,000 - $100,000' },
    { value: '100000+', label: 'Over $100,000' }
  ];

  const bedrooms = [
    { value: '', label: 'Any Bedrooms' },
    { value: '1', label: '1 Bedroom' },
    { value: '2', label: '2 Bedrooms' },
    { value: '3', label: '3 Bedrooms' },
    { value: '4', label: '4 Bedrooms' },
    { value: '5', label: '5+ Bedrooms' }
  ];

  const bathrooms = [
    { value: '', label: 'Any Bathrooms' },
    { value: '1', label: '1 Bathroom' },
    { value: '2', label: '2 Bathrooms' },
    { value: '3', label: '3 Bathrooms' },
    { value: '4', label: '4+ Bathrooms' }
  ];

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== '' && value !== null && value !== undefined && value !== false
  );

  const clearAllFilters = () => {
    onClearFilters();
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold">Filters</h3>
        </div>
        
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="flex items-center space-x-1 text-sm text-red-600 hover:text-red-700 transition-colors"
          >
            <X className="h-4 w-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Property Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Property Type
          </label>
          <select
            value={filters.type || ''}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {propertyTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price Range
          </label>
          <select
            value={filters.priceRange || ''}
            onChange={(e) => handleFilterChange('priceRange', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {priceRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {/* Bedrooms */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bedrooms
          </label>
          <select
            value={filters.bedrooms || ''}
            onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {bedrooms.map(bedroom => (
              <option key={bedroom.value} value={bedroom.value}>
                {bedroom.label}
              </option>
            ))}
          </select>
        </div>

        {/* Bathrooms */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bathrooms
          </label>
          <select
            value={filters.bathrooms || ''}
            onChange={(e) => handleFilterChange('bathrooms', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {bathrooms.map(bathroom => (
              <option key={bathroom.value} value={bathroom.value}>
                {bathroom.label}
              </option>
            ))}
          </select>
        </div>

        {/* Features */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Features
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.furnished || false}
                onChange={(e) => handleFilterChange('furnished', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Furnished</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.parking || false}
                onChange={(e) => handleFilterChange('parking', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Parking</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.pool || false}
                onChange={(e) => handleFilterChange('pool', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Swimming Pool</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.garden || false}
                onChange={(e) => handleFilterChange('garden', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Garden</span>
            </label>
          </div>
        </div>

        {/* Property Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="status"
                value=""
                checked={!filters.status || filters.status === ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700">All Status</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="status"
                value="active"
                checked={filters.status === 'active'}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700">Available</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="status"
                value="featured"
                checked={filters.status === 'featured'}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700">Featured Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Active Filters:</h4>
          <div className="flex flex-wrap gap-2">
            {filters.type && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                Type: {propertyTypes.find(t => t.value === filters.type)?.label}
              </span>
            )}
            {filters.priceRange && (
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                Price: {priceRanges.find(p => p.value === filters.priceRange)?.label}
              </span>
            )}
            {filters.bedrooms && (
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                Bedrooms: {bedrooms.find(b => b.value === filters.bedrooms)?.label}
              </span>
            )}
            {filters.bathrooms && (
              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                Bathrooms: {bathrooms.find(b => b.value === filters.bathrooms)?.label}
              </span>
            )}
            {filters.furnished && (
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">
                Furnished
              </span>
            )}
            {filters.parking && (
              <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs">
                Parking
              </span>
            )}
            {filters.pool && (
              <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded text-xs">
                Pool
              </span>
            )}
            {filters.garden && (
              <span className="bg-teal-100 text-teal-800 px-2 py-1 rounded text-xs">
                Garden
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyFilters;