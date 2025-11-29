// User roles
const USER_ROLES = {
  TENANT: 'tenant',
  LANDLORD: 'landlord',
  AGENT: 'agent',
  ADMIN: 'admin'
};

// Property types
const PROPERTY_TYPES = {
  APARTMENT: 'apartment',
  HOUSE: 'house',
  VILLA: 'villa',
  COMMERCIAL: 'commercial',
  LAND: 'land',
  OFFICE: 'office',
  SHOP: 'shop'
};

// Property categories
const PROPERTY_CATEGORIES = {
  RENT: 'rent',
  SALE: 'sale',
  LEASE: 'lease'
};

// Property status
const PROPERTY_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  RENTED: 'rented',
  SOLD: 'sold',
  UNDER_REVIEW: 'under_review'
};

// Booking status
const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Verification status
const VERIFICATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

// Document types
const DOCUMENT_TYPES = {
  ID: 'id',
  LICENSE: 'license',
  CERTIFICATE: 'certificate',
  UTILITY_BILL: 'utility_bill'
};

// Subscription plans
const SUBSCRIPTION_PLANS = {
  BASIC: 'basic',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise'
};

// East African countries
const COUNTRIES = {
  ETHIOPIA: 'Ethiopia',
  KENYA: 'Kenya',
  TANZANIA: 'Tanzania',
  UGANDA: 'Uganda',
  RWANDA: 'Rwanda'
};

// Ethiopian cities
const ETHIOPIAN_CITIES = {
  ADDIS_ABABA: 'addis_ababa',
  DIRE_DAWA: 'dire_dawa',
  BAHIR_DAR: 'bahir_dar',
  HAWASSA: 'hawassa',
  MEKELE: 'mekele',
  ADAMA: 'adama',
  GONDAR: 'gondar',
  JIMMA: 'jimma',
  DESSIE: 'dessie',
  HARAR: 'harar'
};

// Currencies
const CURRENCIES = {
  USD: 'USD',
  ETB: 'ETB',
  KES: 'KES',
  TZS: 'TZS',
  UGX: 'UGX'
};

// Languages
const LANGUAGES = {
  ENGLISH: 'en',
  AMHARIC: 'am',
  SWAHILI: 'sw',
  FRENCH: 'fr',
  GERMAN: 'de'
};

// Notification types
const NOTIFICATION_TYPES = {
  BOOKING_REQUEST: 'booking_request',
  BOOKING_CONFIRMED: 'booking_confirmed',
  BOOKING_CANCELLED: 'booking_cancelled',
  PROPERTY_APPROVED: 'property_approved',
  PROPERTY_REJECTED: 'property_rejected',
  NEW_MESSAGE: 'new_message',
  PAYMENT_RECEIVED: 'payment_received'
};

// Price periods
const PRICE_PERIODS = {
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
  DAILY: 'daily',
  ONE_TIME: 'one-time'
};

// Cache keys
const CACHE_KEYS = {
  FEATURED_PROPERTIES: 'properties:featured',
  FEATURED_AGENTS: 'agents:featured',
  USER_PROFILE: (userId) => `user:${userId}`,
  AGENT_PROFILE: (agentId) => `agent:${agentId}`,
  PROPERTY_SEARCH: (query) => `properties:${Buffer.from(JSON.stringify(query)).toString('base64')}`
};

// API response messages
const MESSAGES = {
  SUCCESS: {
    REGISTER: 'Registration successful',
    LOGIN: 'Login successful',
    PROPERTY_CREATED: 'Property created successfully',
    PROPERTY_UPDATED: 'Property updated successfully',
    PROPERTY_DELETED: 'Property deleted successfully',
    BOOKING_CREATED: 'Booking created successfully',
    BOOKING_UPDATED: 'Booking status updated successfully',
    PROFILE_UPDATED: 'Profile updated successfully'
  },
  ERROR: {
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'Access forbidden',
    NOT_FOUND: 'Resource not found',
    VALIDATION_ERROR: 'Validation failed',
    SERVER_ERROR: 'Internal server error',
    DUPLICATE_ENTRY: 'Duplicate entry found',
    INVALID_CREDENTIALS: 'Invalid credentials',
    ACCOUNT_SUSPENDED: 'Account suspended'
  }
};

// File upload limits
const UPLOAD_LIMITS = {
  PROPERTY_IMAGES: {
    MAX_COUNT: 10,
    MAX_SIZE: 5 * 1024 * 1024 // 5MB
  },
  AVATAR: {
    MAX_COUNT: 1,
    MAX_SIZE: 2 * 1024 * 1024 // 2MB
  },
  DOCUMENTS: {
    MAX_COUNT: 5,
    MAX_SIZE: 10 * 1024 * 1024 // 10MB
  }
};

module.exports = {
  USER_ROLES,
  PROPERTY_TYPES,
  PROPERTY_CATEGORIES,
  PROPERTY_STATUS,
  BOOKING_STATUS,
  VERIFICATION_STATUS,
  DOCUMENT_TYPES,
  SUBSCRIPTION_PLANS,
  COUNTRIES,
  ETHIOPIAN_CITIES,
  CURRENCIES,
  LANGUAGES,
  NOTIFICATION_TYPES,
  PRICE_PERIODS,
  CACHE_KEYS,
  MESSAGES,
  UPLOAD_LIMITS
};