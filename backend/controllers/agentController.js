const AgentProfile = require('../models/AgentProfile');
const User = require('../models/User');
const Property = require('../models/Property');
const { validationResult } = require('express-validator');
const cacheService = require('../services/cacheService');

class AgentController {
  async getAgentProfile(req, res) {
    try {
      const { id } = req.params;

      const cached = await cacheService.getCachedAgentProfile(id);
      if (cached) {
        return res.json({
          success: true,
          agent: cached
        });
      }

      const agentProfile = await AgentProfile.findOne({ user: id })
        .populate('user', 'profile email phone')
        .populate('portfolio.property');

      if (!agentProfile) {
        return res.status(404).json({
          success: false,
          message: 'Agent profile not found'
        });
      }

      const properties = await Property.find({
        agent: id,
        status: 'active'
      }).limit(10);

      const response = {
        ...agentProfile.toObject(),
        properties
      };

      await cacheService.cacheAgentProfile(id, response);

      res.json({
        success: true,
        agent: response
      });
    } catch (error) {
      console.error('Get agent profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async updateAgentProfile(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          errors: errors.array() 
        });
      }

      const agentProfile = await AgentProfile.findOneAndUpdate(
        { user: req.user.id },
        { $set: req.body },
        { new: true, runValidators: true }
      ).populate('user', 'profile email phone');

      if (!agentProfile) {
        return res.status(404).json({
          success: false,
          message: 'Agent profile not found'
        });
      }

      await cacheService.del(`agent:${req.user.id}`);

      res.json({
        success: true,
        agent: agentProfile
      });
    } catch (error) {
      console.error('Update agent profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async getAgents(req, res) {
    try {
      const { page = 1, limit = 20, city, specialization, minRating } = req.query;
      
      let query = { isVerified: true };
      
      if (specialization) {
        query.specialization = { $in: [specialization] };
      }
      if (minRating) {
        query['ratings.average'] = { $gte: parseFloat(minRating) };
      }

      const agents = await AgentProfile.find(query)
        .populate('user', 'profile email phone')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .sort({ 'ratings.average': -1, featured: -1 });

      const total = await AgentProfile.countDocuments(query);

      let filteredAgents = agents;
      if (city) {
        const agentIds = agents.map(agent => agent.user._id);
        const properties = await Property.find({
          agent: { $in: agentIds },
          'location.city': new RegExp(city, 'i')
        }).distinct('agent');

        filteredAgents = agents.filter(agent => 
          properties.includes(agent.user._id)
        );
      }

      res.json({
        success: true,
        agents: filteredAgents,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredAgents.length,
          pages: Math.ceil(filteredAgents.length / limit)
        }
      });
    } catch (error) {
      console.error('Get agents error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async addReview(req, res) {
    try {
      const { agentId } = req.params;
      const { rating, comment } = req.body;

      const agentProfile = await AgentProfile.findOne({ user: agentId });
      
      if (!agentProfile) {
        return res.status(404).json({
          success: false,
          message: 'Agent not found'
        });
      }

      const existingReview = agentProfile.ratings.reviews.find(
        review => review.user.toString() === req.user.id
      );

      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this agent'
        });
      }

      agentProfile.ratings.reviews.push({
        user: req.user.id,
        rating,
        comment
      });

      await agentProfile.updateRatings();
      await agentProfile.save();

      await cacheService.del(`agent:${agentId}`);

      res.json({
        success: true,
        message: 'Review added successfully',
        review: agentProfile.ratings.reviews[agentProfile.ratings.reviews.length - 1]
      });
    } catch (error) {
      console.error('Add review error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async getFeaturedAgents(req, res) {
    try {
      const cached = await cacheService.get('agents:featured');
      if (cached) {
        return res.json({
          success: true,
          agents: cached
        });
      }

      const agents = await AgentProfile.find({ 
        featured: true,
        isVerified: true 
      })
        .populate('user', 'profile email phone')
        .limit(8)
        .sort({ 'ratings.average': -1 });

      await cacheService.set('agents:featured', agents, 1800);

      res.json({
        success: true,
        agents
      });
    } catch (error) {
      console.error('Get featured agents error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = new AgentController();