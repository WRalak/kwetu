const express = require('express');
const { paginationValidation, idParamValidation } = require('../middleware/validation');
const userController = require('../controllers/userController');
const { auth, adminAuth } = require('../middleware/auth');
const { uploadDocuments, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, userController.getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, userController.updateProfile);

// @route   POST /api/users/documents
// @desc    Upload verification documents
// @access  Private
router.post('/documents', auth, uploadDocuments.array('documents', 5), handleUploadError, userController.uploadDocuments);

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/', auth, adminAuth, paginationValidation, userController.getUsers);

// @route   PUT /api/users/:userId/suspend
// @desc    Suspend user
// @access  Private (Admin)
router.put('/:userId/suspend', auth, adminAuth, idParamValidation, userController.suspendUser);

// @route   PUT /api/users/:userId/verify
// @desc    Verify user
// @access  Private (Admin)
router.put('/:userId/verify', auth, adminAuth, idParamValidation, userController.verifyUser);

module.exports = router;