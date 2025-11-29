const express = require('express');
const { agentProfileValidation, paginationValidation, idParamValidation } = require('../middleware/validation');
const agentController = require('../controllers/agentController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/agents
// @desc    Get all agents
// @access  Public
router.get('/', paginationValidation, agentController.getAgents);

// @route   GET /api/agents/featured
// @desc    Get featured agents
// @access  Public
router.get('/featured', agentController.getFeaturedAgents);

// @route   GET /api/agents/:id
// @desc    Get agent profile
// @access  Public
router.get('/:id', idParamValidation, agentController.getAgentProfile);

// @route   PUT /api/agents/profile
// @desc    Update agent profile
// @access  Private (Agent)
router.put('/profile', auth, agentProfileValidation, agentController.updateAgentProfile);

// @route   POST /api/agents/:agentId/reviews
// @desc    Add review to agent
// @access  Private
router.post('/:agentId/reviews', auth, idParamValidation, agentController.addReview);

module.exports = router;