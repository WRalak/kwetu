import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import {
  setLoading,
  setProperties,
  setProperty,
  setError,
  setFilters,
  setPagination,
} from '../store/slices/propertySlice';
import { propertyService } from '../services/properties';

export const useProperties = () => {
  const dispatch = useDispatch();
  const { properties, property, loading, error, filters, pagination } = useSelector(
    (state) => state.properties
  );

  const fetchProperties = useCallback(async (params = {}) => {
    dispatch(setLoading(true));
    try {
      const response = await propertyService.getProperties(params);
      dispatch(setProperties(response.data.properties));
      dispatch(setPagination(response.data.pagination));
      return response;
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Failed to fetch properties'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const fetchProperty = useCallback(async (id) => {
    dispatch(setLoading(true));
    try {
      const response = await propertyService.getProperty(id);
      dispatch(setProperty(response.data));
      return response;
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Failed to fetch property'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const createProperty = useCallback(async (propertyData) => {
    dispatch(setLoading(true));
    try {
      const response = await propertyService.createProperty(propertyData);
      return response;
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Failed to create property'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const updateProperty = useCallback(async (id, propertyData) => {
    dispatch(setLoading(true));
    try {
      const response = await propertyService.updateProperty(id, propertyData);
      return response;
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Failed to update property'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const updateFilters = useCallback((newFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  return {
    properties,
    property,
    loading,
    error,
    filters,
    pagination,
    fetchProperties,
    fetchProperty,
    createProperty,
    updateProperty,
    updateFilters,
  };
};