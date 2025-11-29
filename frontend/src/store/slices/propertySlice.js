// frontend/src/store/slices/propertySlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { propertyService } from '../../services/properties';

export const getFeaturedProperties = createAsyncThunk(
  'properties/getFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const response = await propertyService.getFeaturedProperties();
      return response;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const searchProperties = createAsyncThunk(
  'properties/search',
  async (searchParams, { rejectWithValue }) => {
    try {
      const response = await propertyService.getProperties(searchParams);
      return response;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getPropertyById = createAsyncThunk(
  'properties/getById',
  async (propertyId, { rejectWithValue }) => {
    try {
      const response = await propertyService.getPropertyById(propertyId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const propertySlice = createSlice({
  name: 'properties',
  initialState: {
    featuredProperties: [],
    searchResults: [],
    currentProperty: null,
    loading: false,
    error: null,
    searchParams: {},
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      pages: 0
    }
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchParams = {};
      state.pagination = {
        page: 1,
        limit: 20,
        total: 0,
        pages: 0
      };
    },
    setSearchParams: (state, action) => {
      state.searchParams = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Featured Properties
      .addCase(getFeaturedProperties.pending, (state) => {
        state.loading = true;
      })
      .addCase(getFeaturedProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.featuredProperties = action.payload.properties;
      })
      .addCase(getFeaturedProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to load featured properties';
      })
      // Search Properties
      .addCase(searchProperties.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload.properties;
        state.pagination = action.payload.pagination;
      })
      .addCase(searchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Search failed';
      })
      // Get Property by ID
      .addCase(getPropertyById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProperty = action.payload.property;
      })
      .addCase(getPropertyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to load property';
      });
  }
});

export const { clearError, clearSearchResults, setSearchParams } = propertySlice.actions;
export default propertySlice.reducer;