/* eslint-disable react-hooks/preserve-manual-memoization */
// components/PropertySearch.jsx
import React, { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { searchProperties } from '../store/slices/propertySlice';
import { MapPin, Search, Filter } from 'lucide-react';

const PropertySearch = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useState({
    query: '',
    city: '',
    type: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: ''
  });

  const cities = [
    'Addis Ababa', 'Dire Dawa', 'Bahir Dar', 'Hawassa', 'Mekele',
    'Adama', 'Gondar', 'Jimma', 'Dessie', 'Harar'
  ];

  const propertyTypes = [
    'apartment', 'house', 'villa', 'commercial', 'land'
  ];

  const handleSearch = useCallback(() => {
    dispatch(searchProperties(searchParams));
  }, [dispatch, searchParams]);

  const handleInputChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search properties..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchParams.query}
            onChange={(e) => handleInputChange('query', e.target.value)}
          />
        </div>

        {/* City Select */}
        <div className="relative">
          <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <select
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchParams.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
          >
            <option value="">All Cities</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        {/* Property Type */}
        <select
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={searchParams.type}
          onChange={(e) => handleInputChange('type', e.target.value)}
        >
          <option value="">All Types</option>
          {propertyTypes.map(type => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>

        {/* Bedrooms */}
        <select
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={searchParams.bedrooms}
          onChange={(e) => handleInputChange('bedrooms', e.target.value)}
        >
          <option value="">Any Bedrooms</option>
          {[1,2,3,4,5].map(num => (
            <option key={num} value={num}>{num}+ Bedrooms</option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <input
          type="number"
          placeholder="Min Price"
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={searchParams.minPrice}
          onChange={(e) => handleInputChange('minPrice', e.target.value)}
        />
        <input
          type="number"
          placeholder="Max Price"
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={searchParams.maxPrice}
          onChange={(e) => handleInputChange('maxPrice', e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Search Properties
        </button>
      </div>
    </div>
  );
};

export default PropertySearch;