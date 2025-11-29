const { body, param, query } = require('express-validator');

const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName')
    .notEmpty()
    .trim()
    .withMessage('First name is required'),
  body('lastName')
    .notEmpty()
    .trim()
    .withMessage('Last name is required'),
  body('phone')
    .notEmpty()
    .withMessage('Phone number is required'),
  body('role')
    .isIn(['tenant', 'landlord', 'agent'])
    .withMessage('Role must be tenant, landlord, or agent')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const propertyValidation = [
  body('title')
    .notEmpty()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title is required and must be less than 100 characters'),
  body('description')
    .notEmpty()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description is required and must be less than 2000 characters'),
  body('price.amount')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Price amount must be a positive number'),
  body('price.currency')
    .isIn(['USD', 'ETB', 'KES', 'TZS', 'UGX'])
    .withMessage('Invalid currency'),
  body('type')
    .isIn(['apartment', 'house', 'villa', 'commercial', 'land', 'office', 'shop'])
    .withMessage('Invalid property type'),
  body('category')
    .isIn(['rent', 'sale', 'lease'])
    .withMessage('Invalid category'),
  body('location.city')
    .notEmpty()
    .withMessage('City is required'),
  body('location.country')
    .isIn(['Ethiopia', 'Kenya', 'Tanzania', 'Uganda', 'Rwanda'])
    .withMessage('Invalid country'),
  body('location.coordinates.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  body('location.coordinates.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude')
];

const bookingValidation = [
  body('propertyId')
    .isMongoId()
    .withMessage('Invalid property ID'),
  body('date')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('time')
    .notEmpty()
    .withMessage('Time is required'),
  body('message')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Message must be less than 500 characters')
];

const agentProfileValidation = [
  body('company.name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company name must be less than 100 characters'),
  body('licenseNumber')
    .notEmpty()
    .withMessage('License number is required'),
  body('specialization')
    .optional()
    .isArray()
    .withMessage('Specialization must be an array'),
  body('contact.officePhone')
    .optional()
    .isMobilePhone()
    .withMessage('Invalid office phone number'),
  body('contact.whatsapp')
    .optional()
    .isMobilePhone()
    .withMessage('Invalid WhatsApp number'),
  body('fees.commission')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Commission must be between 0 and 100')
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const idParamValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

module.exports = {
  registerValidation,
  loginValidation,
  propertyValidation,
  bookingValidation,
  agentProfileValidation,
  paginationValidation,
  idParamValidation
};