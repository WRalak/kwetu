const Property = require('../models/Property');
const User = require('../models/User');
const CacheService = require('../services/cacheService');
const AIService = require('../services/aiService');
const { validationResult } = require('express-validator');

class PropertyController {
  async createProperty(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          errors: errors.array() 
        });
      }

      const propertyData = req.body;
      const userId = req.user.id;

      const user = await User.findById(userId);
      if (!user.verification.isVerified && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Account verification required to list properties'
        });
      }

      if (!propertyData.description) {
        propertyData.description = await AIService.generatePropertyDescription(propertyData);
      }

      const isSuspicious = await AIService.detectFraudulentContent(
        propertyData.title + ' ' + propertyData.description
      );

      if (isSuspicious) {
        return res.status(400).json({
          success: false,
          message: 'Property listing requires manual review for security reasons'
        });
      }

      const property = new Property({
        ...propertyData,
        owner: userId,
        agent: user.role === 'agent' ? userId : null
      });

      await property.save();
      
      await CacheService.del('properties:featured');
      await CacheService.del('properties:recent');
      
      await property.populate('owner', 'profile firstName lastName');
      await property.populate('agent', 'profile firstName lastName');

      res.status(201).json({
        success: true,
        property
      });
    } catch (error) {
      console.error('Create property error:', error);
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async searchProperties(req, res) {
    try {
      const { query, filters, page = 1, limit = 20, lang = 'en' } = req.query;
      
      const cacheKey = { query, filters, page, limit, lang };
      const cached = await CacheService.getCachedProperties(cacheKey);
      
      if (cached) {
        return res.json({
          success: true,
          ...cached
        });
      }

      let searchCriteria = { status: 'active' };
      
      if (query) {
        searchCriteria.$text = { $search: query };
      }

      if (filters) {
        const filterObj = JSON.parse(filters);
        Object.assign(searchCriteria, filterObj);
      }

      const properties = await Property.find(searchCriteria)
        .populate('owner', 'profile firstName lastName')
        .populate('agent', 'profile firstName lastName')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      const total = await Property.countDocuments(searchCriteria);

      if (lang !== 'en') {
        for (let property of properties) {
          property.description = await AIService.translateText(property.description, lang);
        }
      }

      const result = {
        properties,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };

      await CacheService.cacheProperties(cacheKey, result);

      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error('Search properties error:', error);
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async getPropertyById(req, res) {
    try {
      const property = await Property.findById(req.params.id)
        .populate('owner', 'profile firstName lastName phone email')
        .populate('agent', 'profile firstName lastName phone email');

      if (!property) {
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      property.views += 1;
      await property.save();

      res.json({
        success: true,
        property
      });
    } catch (error) {
      console.error('Get property error:', error);
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async updateProperty(req, res) {
    try {
      const property = await Property.findById(req.params.id);
      
      if (!property) {
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this property'
        });
      }

      const updatedProperty = await Property.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true }
      ).populate('owner', 'profile firstName lastName')
       .populate('agent', 'profile firstName lastName');

      await CacheService.del('properties:featured');
      await CacheService.del(`property:${req.params.id}`);

      res.json({
        success: true,
        property: updatedProperty
      });
    } catch (error) {
      console.error('Update property error:', error);
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async deleteProperty(req, res) {
    try {
      const property = await Property.findById(req.params.id);
      
      if (!property) {
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this property'
        });
      }

      await Property.findByIdAndDelete(req.params.id);

      await CacheService.del('properties:featured');
      await CacheService.del(`property:${req.params.id}`);

      res.json({
        success: true,
        message: 'Property deleted successfully'
      });
    } catch (error) {
      console.error('Delete property error:', error);
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async getFeaturedProperties(req, res) {
    try {
      const cached = await CacheService.get('properties:featured');
      if (cached) {
        return res.json({
          success: true,
          properties: cached
        });
      }

      const properties = await Property.find({ 
        isFeatured: true, 
        status: 'active' 
      })
        .populate('owner', 'profile firstName lastName')
        .populate('agent', 'profile firstName lastName')
        .limit(10)
        .sort({ createdAt: -1 });

      await CacheService.set('properties:featured', properties, 1800);
      
      res.json({
        success: true,
        properties
      });
    } catch (error) {
      console.error('Get featured properties error:', error);
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async getUserProperties(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const userId = req.user.id;

      const properties = await Property.find({ owner: userId })
        .populate('owner', 'profile firstName lastName')
        .populate('agent', 'profile firstName lastName')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      const total = await Property.countDocuments({ owner: userId });

      res.json({
        success: true,
        properties,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get user properties error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = new PropertyController();