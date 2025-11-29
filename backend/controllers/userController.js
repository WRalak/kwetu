const User = require('../models/User');
const AgentProfile = require('../models/AgentProfile');
const { validationResult } = require('express-validator');
const cacheService = require('../services/cacheService');

class UserController {
  async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.id).select('-password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      let agentProfile = null;
      if (user.role === 'agent') {
        agentProfile = await AgentProfile.findOne({ user: user._id });
      }

      res.json({
        success: true,
        user: {
          ...user.toObject(),
          agentProfile
        }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          errors: errors.array() 
        });
      }

      const { firstName, lastName, phone, bio, languages } = req.body;
      
      const user = await User.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            'profile.firstName': firstName,
            'profile.lastName': lastName,
            'profile.phone': phone,
            'profile.bio': bio,
            'profile.languages': languages
          }
        },
        { new: true }
      ).select('-password');

      await cacheService.invalidateUserCaches(req.user.id);

      res.json({
        success: true,
        user
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async uploadDocuments(req, res) {
    try {
      const { documentType } = req.body;
      const files = req.files;

      if (!files || files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files uploaded'
        });
      }

      const user = await User.findById(req.user.id);
      
      files.forEach(file => {
        user.verification.documents.push({
          type: documentType,
          url: file.path,
          status: 'pending'
        });
      });

      await user.save();

      res.json({
        success: true,
        message: 'Documents uploaded successfully',
        documents: user.verification.documents
      });
    } catch (error) {
      console.error('Upload documents error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async getUsers(req, res) {
    try {
      const { page = 1, limit = 20, role, verified } = req.query;
      
      let query = {};
      if (role) query.role = role;
      if (verified) query['verification.isVerified'] = verified === 'true';

      const users = await User.find(query)
        .select('-password')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(query);

      res.json({
        success: true,
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async suspendUser(req, res) {
    try {
      const { userId } = req.params;
      const { reason } = req.body;

      const user = await User.findByIdAndUpdate(
        userId,
        {
          isSuspended: true,
          suspensionReason: reason
        },
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      await cacheService.invalidateUserCaches(userId);

      res.json({
        success: true,
        message: 'User suspended successfully',
        user
      });
    } catch (error) {
      console.error('Suspend user error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async verifyUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findByIdAndUpdate(
        userId,
        {
          'verification.isVerified': true,
          'verification.verifiedAt': new Date(),
          'verification.verifiedBy': req.user.id
        },
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      await cacheService.invalidateUserCaches(userId);

      res.json({
        success: true,
        message: 'User verified successfully',
        user
      });
    } catch (error) {
      console.error('Verify user error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = new UserController();