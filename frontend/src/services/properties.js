// frontend/src/services/properties.js
import api from './api';

export const propertyService = {
  // Get all properties with filters
  getProperties: async (params = {}) => {
    const response = await api.get('/properties', { params });
    return response.data;
  },

  // Get featured properties
  getFeaturedProperties: async () => {
    const response = await api.get('/properties/featured');
    return response.data;
  },

  // Get property by ID
  getPropertyById: async (id) => {
    const response = await api.get(`/properties/${id}`);
    return response.data;
  },

  // Create new property
  createProperty: async (propertyData) => {
    const response = await api.post('/properties', propertyData);
    return response.data;
  },

  // Update property
  updateProperty: async (id, propertyData) => {
    const response = await api.put(`/properties/${id}`, propertyData);
    return response.data;
  },

  // Delete property
  deleteProperty: async (id) => {
    const response = await api.delete(`/properties/${id}`);
    return response.data;
  },

  // Search properties
  searchProperties: async (query, filters = {}) => {
    const response = await api.get('/properties/search', {
      params: { query, filters: JSON.stringify(filters) }
    });
    return response.data;
  }
};