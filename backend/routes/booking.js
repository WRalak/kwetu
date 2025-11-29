const express = require('express');
const { bookingValidation, paginationValidation, idParamValidation } = require('../middleware/validation');
const bookingController = require('../controllers/bookingController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', auth, paginationValidation, bookingController.getBookings);

// @route   GET /api/bookings/stats
// @desc    Get booking statistics
// @access  Private
router.get('/stats', auth, bookingController.getBookingStats);

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/', auth, bookingValidation, bookingController.createBooking);

// @route   PUT /api/bookings/:bookingId/status
// @desc    Update booking status
// @access  Private
router.put('/:bookingId/status', auth, idParamValidation, bookingController.updateBookingStatus);

module.exports = router;