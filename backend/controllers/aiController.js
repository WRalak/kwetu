const AIService = require('../services/aiService');
const Property = require('../models/Property');

class AIController {
  async translateContent(req, res) {
    try {
      const { text, targetLanguage } = req.body;

      if (!text || !targetLanguage) {
        return res.status(400).json({
          success: false,
          message: 'Text and target language are required'
        });
      }

      const translatedText = await AIService.translateText(text, targetLanguage);

      res.json({
        success: true,
        original: text,
        translated: translatedText,
        language: targetLanguage
      });
    } catch (error) {
      console.error('Translation error:', error);
      res.status(500).json({
        success: false,
        message: 'Translation failed'
      });
    }
  }

  async getPropertyInsights(req, res) {
    try {
      const { propertyId } = req.params;

      const property = await Property.findById(propertyId);
      if (!property) {
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      const insights = await AIService.analyzePropertyTrends(
        property.location.city,
        property.type
      );

      const advice = await AIService.generateInvestmentAdvice(
        property.location.city,
        property.type
      );

      res.json({
        success: true,
        insights: {
          ...insights,
          advice,
          propertyValue: {
            estimated: property.price.amount,
            trend: insights.trend,
            recommendation: insights.recommendation
          }
        }
      });
    } catch (error) {
      console.error('Get property insights error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate insights'
      });
    }
  }

  async smartSearch(req, res) {
    try {
      const { query, location, filters = {} } = req.body;

      if (!query) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required'
        });
      }

      const enhancedQuery = await AIService.enhanceSearchQuery(query, location);

      let searchCriteria = {
        status: 'active',
        $text: { $search: enhancedQuery }
      };

      if (location) {
        searchCriteria['location.city'] = new RegExp(location, 'i');
      }

      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          searchCriteria[key] = filters[key];
        }
      });

      const properties = await Property.find(searchCriteria)
        .populate('owner', 'profile firstName lastName')
        .populate('agent', 'profile firstName lastName')
        .limit(20)
        .sort({ score: { $meta: 'textScore' } });

      res.json({
        success: true,
        properties,
        search: {
          original: query,
          enhanced: enhancedQuery,
          results: properties.length
        }
      });
    } catch (error) {
      console.error('Smart search error:', error);
      res.status(500).json({
        success: false,
        message: 'Search failed'
      });
    }
  }

  async generateDescription(req, res) {
    try {
      const { propertyData } = req.body;

      if (!propertyData) {
        return res.status(400).json({
          success: false,
          message: 'Property data is required'
        });
      }

      const description = await AIService.generatePropertyDescription(propertyData);

      res.json({
        success: true,
        description
      });
    } catch (error) {
      console.error('Generate description error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate description'
      });
    }
  }

  async checkContentSafety(req, res) {
    try {
      const { content } = req.body;

      if (!content) {
        return res.status(400).json({
          success: false,
          message: 'Content is required'
        });
      }

      const isSuspicious = await AIService.detectFraudulentContent(content);

      res.json({
        success: true,
        isSuspicious,
        message: isSuspicious ? 
          'Content requires manual review' : 
          'Content appears safe'
      });
    } catch (error) {
      console.error('Content safety check error:', error);
      res.status(500).json({
        success: false,
        message: 'Safety check failed'
      });
    }
  }
}

module.exports = new AIController();