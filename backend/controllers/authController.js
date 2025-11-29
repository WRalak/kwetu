const User = require('../models/User');
const AgentProfile = require('../models/AgentProfile');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const cacheService = require('../services/cacheService');
const emailService = require('../services/emailService');

class AuthController {
  async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          errors: errors.array() 
        });
      }

      const { email, password, firstName, lastName, phone, role, company, licenseNumber } = req.body;

      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({
          success: false,
          message: 'User already exists'
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = new User({
        email,
        password: hashedPassword,
        role,
        profile: {
          firstName,
          lastName,
          phone
        }
      });

      await user.save();

      if (role === 'agent') {
        const agentProfile = new AgentProfile({
          user: user._id,
          company,
          licenseNumber
        });
        await agentProfile.save();
      }

      const payload = {
        user: {
          id: user.id,
          role: user.role
        }
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

      await cacheService.cacheUserProfile(user.id, user);

      // Send welcome email
      await emailService.sendWelcomeEmail(email, user);

      res.status(201).json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          profile: user.profile
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during registration'
      });
    }
  }

  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          errors: errors.array() 
        });
      }

      const { email, password } = req.body;

      let user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      if (user.isSuspended) {
        return res.status(403).json({
          success: false,
          message: 'Account suspended. Please contact support.'
        });
      }

      user.lastLogin = new Date();
      user.loginCount += 1;
      await user.save();

      const payload = {
        user: {
          id: user.id,
          role: user.role
        }
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

      await cacheService.cacheUserProfile(user.id, user);

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          profile: user.profile,
          isVerified: user.verification.isVerified
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during login'
      });
    }
  }

  async getCurrentUser(req, res) {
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
      console.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = new AuthController();