const express = require('express');
const aiController = require('../controllers/aiController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/ai/translate
// @desc    Translate text
// @access  Public
router.post('/translate', aiController.translateContent);

// @route   POST /api/ai/smart-search
// @desc    AI-powered property search
// @access  Public
router.post('/smart-search', aiController.smartSearch);

// @route   POST /api/ai/generate-description
// @desc    Generate property description
// @access  Private
router.post('/generate-description', auth, aiController.generateDescription);

// @route   POST /api/ai/check-safety
// @desc    Check content for fraud
// @access  Private
router.post('/check-safety', auth, aiController.checkContentSafety);

// @route   GET /api/ai/property/:propertyId/insights
// @desc    Get property insights
// @access  Public
router.get('/property/:propertyId/insights', aiController.getPropertyInsights);

module.exports = router;