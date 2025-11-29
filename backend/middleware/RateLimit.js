const rateLimit = require('express-rate-limit');

// General rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth rate limiter (stricter for auth endpoints)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per windowMs
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Property creation limiter
const propertyCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each user to 10 property creations per hour
  message: {
    success: false,
    message: 'Too many property creations, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// API key-based rate limiter for higher limits
const createApiKeyLimiter = (maxRequests) => {
  return rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: maxRequests,
    message: {
      success: false,
      message: 'API rate limit exceeded'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
      return req.headers['x-api-key'] || req.ip;
    }
  });
};

// Dynamic rate limiting based on user role
const dynamicLimiter = (req, res, next) => {
  let maxRequests = 100; // Default for unauthenticated users

  if (req.user) {
    switch (req.user.role) {
      case 'admin':
        maxRequests = 10000;
        break;
      case 'agent':
        maxRequests = 5000;
        break;
      case 'landlord':
        maxRequests = 2000;
        break;
      case 'tenant':
        maxRequests = 1000;
        break;
      default:
        maxRequests = 1000;
    }
  }

  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    message: {
      success: false,
      message: 'Rate limit exceeded for your user role'
    },
    standardHeaders: true,
    legacyHeaders: false,
  })(req, res, next);
};

module.exports = {
  generalLimiter,
  authLimiter,
  propertyCreationLimiter,
  createApiKeyLimiter,
  dynamicLimiter
};