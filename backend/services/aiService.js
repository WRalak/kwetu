const { TranslationServiceClient } = require('@google-cloud/translate');
const natural = require('natural');
const axios = require('axios');

class AIService {
  constructor() {
    this.translateClient = new TranslationServiceClient();
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
    
    this.initializeRealEstateCorpus();
  }

  initializeRealEstateCorpus() {
    const realEstateTerms = [
      'apartment', 'house', 'villa', 'commercial', 'residential',
      'bedroom', 'bathroom', 'kitchen', 'living room', 'garage',
      'pool', 'garden', 'furnished', 'unfurnished', 'modern',
      'traditional', 'luxury', 'affordable', 'spacious', 'cozy',
      'central location', 'prime location', 'waterfront', 'mountain view',
      'city view', 'secure', 'gated community', 'parking', 'utilities included'
    ];

    realEstateTerms.forEach(term => {
      this.tfidf.addDocument(term);
    });
  }

  async translateText(text, targetLanguage) {
    try {
      if (!text || targetLanguage === 'en') {
        return text;
      }

      const supportedLanguages = ['am', 'sw', 'fr', 'de'];
      if (!supportedLanguages.includes(targetLanguage)) {
        return text;
      }

      const [response] = await this.translateClient.translateText({
        parent: `projects/${process.env.GOOGLE_PROJECT_ID}/locations/global`,
        contents: [text],
        mimeType: 'text/plain',
        sourceLanguageCode: 'en',
        targetLanguageCode: targetLanguage,
      });

      return response.translations[0].translatedText;
    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  }

  async generatePropertyDescription(propertyData) {
    try {
      const { type, features, location } = propertyData;
      
      const prompts = {
        apartment: `Generate a compelling description for a ${features.bedrooms}-bedroom apartment in ${location.city}. Highlight: ${features.amenities?.join(', ') || 'modern amenities'}.`,
        house: `Create an engaging description for a ${features.bedrooms}-bedroom house in ${location.city}. Features: ${features.amenities?.join(', ') || 'spacious living areas'}.`,
        villa: `Write a luxurious description for a villa in ${location.city}. Emphasize: ${features.amenities?.join(', ') || 'premium features'}.`,
        commercial: `Describe a commercial property in ${location.city} suitable for ${features.amenities?.join(', ') || 'business use'}.`,
        land: `Create a description for land in ${location.city} highlighting investment potential and location advantages.`
      };

      const prompt = prompts[type] || prompts.apartment;

      // In production, integrate with OpenAI API
      // For now, return basic generated description
      return this.generateBasicDescription(propertyData);
    } catch (error) {
      console.error('AI description generation error:', error);
      return `Beautiful ${propertyData.type} located in ${propertyData.location.city}. Contact for more details.`;
    }
  }

  generateBasicDescription(propertyData) {
    const { type, features, location, price } = propertyData;
    
    const descriptors = {
      apartment: ['modern', 'comfortable', 'well-designed', 'convenient'],
      house: ['spacious', 'family-friendly', 'charming', 'well-maintained'],
      villa: ['luxurious', 'prestigious', 'elegant', 'exclusive'],
      commercial: ['strategic', 'professional', 'high-traffic', 'versatile'],
      land: ['prime', 'developable', 'strategic', 'valuable']
    };

    const desc = descriptors[type] || descriptors.apartment;
    const randomDesc = desc[Math.floor(Math.random() * desc.length)];

    return `This ${randomDesc} ${type} is located in the heart of ${location.city}. Featuring ${features.bedrooms} bedrooms and ${features.bathrooms} bathrooms, this property offers ${features.area} square meters of living space. Perfect for ${type === 'commercial' ? 'business opportunities' : 'comfortable living'}. Priced at ${price.amount} ${price.currency} ${price.period}.`;
  }

  async detectFraudulentContent(content) {
    try {
      const suspiciousPatterns = [
        'free', 'urgent', 'immediately', 'cash only', 'no contract',
        'wire transfer', 'western union', 'moneygram', 'paypal friends',
        'too good to be true', 'act now', 'limited time', 'secret',
        'hidden gem', 'below market', 'distress sale'
      ];

      const contentLower = content.toLowerCase();
      let fraudScore = 0;

      suspiciousPatterns.forEach(pattern => {
        if (contentLower.includes(pattern)) {
          fraudScore += 1;
        }
      });

      const words = content.split(' ');
      const capitalizedWords = words.filter(word => 
        word === word.toUpperCase() && word.length > 1
      );
      const capitalizationRatio = capitalizedWords.length / words.length;
      
      if (capitalizationRatio > 0.3) {
        fraudScore += 2;
      }

      const phoneRegex = /(\+?(\d{1,3})?[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/g;
      const emailRegex = /\S+@\S+\.\S+/g;
      
      if (phoneRegex.test(content) || emailRegex.test(content)) {
        fraudScore += 1;
      }

      return fraudScore >= 3;
    } catch (error) {
      console.error('Fraud detection error:', error);
      return false;
    }
  }

  async enhanceSearchQuery(query, location) {
    try {
      const searchEnhancements = {
        'apartment': ['flat', 'condo', 'unit'],
        'house': ['home', 'residence', 'bungalow'],
        'villa': ['mansion', 'estate', 'luxury home'],
        'cheap': ['affordable', 'budget', 'economical'],
        'luxury': ['premium', 'high-end', 'deluxe']
      };

      let enhancedQuery = query;
      
      Object.keys(searchEnhancements).forEach(term => {
        if (query.toLowerCase().includes(term)) {
          enhancedQuery += ' ' + searchEnhancements[term].join(' ');
        }
      });

      return enhancedQuery;
    } catch (error) {
      console.error('Search enhancement error:', error);
      return query;
    }
  }

  async generateLegalComplianceText(country, propertyType) {
    const complianceTemplates = {
      ethiopia: {
        rental: `This rental agreement is governed by the Ethiopian Civil Code. Key provisions include: 1) Security deposit not to exceed 3 months' rent, 2) Minimum 30-day notice for termination, 3) Property must meet basic habitability standards.`,
        sale: `Property transfer governed by Ethiopian Property Law. Requirements: 1) Clear title verification, 2) Payment of transfer taxes, 3) Registration with local authorities.`,
        general: `All transactions must comply with Ethiopian real estate regulations. Verify property ownership and legal status before proceeding.`
      },
      kenya: {
        rental: `Governed by Kenyan Landlord and Tenant laws. Key points: 1) Rent increases limited to once per year, 2) Proper notice required for entry, 3) Deposit held in interest-bearing account.`,
        sale: `Subject to Kenyan Land Registration Act. Ensure: 1) Title deed verification, 2) Land rates clearance, 3) Stamp duty payment.`,
        general: `Comply with National Construction Authority regulations and local county government requirements.`
      }
    };

    const countryTemplate = complianceTemplates[country.toLowerCase()] || complianceTemplates.ethiopia;
    return countryTemplate[propertyType] || countryTemplate.general;
  }

  async analyzePropertyTrends(location, propertyType) {
    return {
      location,
      propertyType,
      averagePrice: this.generateMockPrice(location, propertyType),
      trend: 'stable',
      demand: 'high',
      recommendation: this.generateInvestmentAdvice(location, propertyType)
    };
  }

  generateMockPrice(location, propertyType) {
    const basePrices = {
      apartment: { addis_ababa: 50000, nairobi: 80000, dar_es_salaam: 60000 },
      house: { addis_ababa: 120000, nairobi: 200000, dar_es_salaam: 150000 },
      villa: { addis_ababa: 300000, nairobi: 500000, dar_es_salaam: 400000 }
    };

    return basePrices[propertyType]?.[location] || 50000;
  }

  generateInvestmentAdvice(location, propertyType) {
    const advice = {
      apartment: `Apartments in ${location} show strong rental demand. Consider properties near universities or business districts.`,
      house: `Family homes in ${location} maintain stable value. Look for properties in established neighborhoods with good schools.`,
      villa: `Luxury properties in ${location} appeal to expatriates and high-net-worth individuals. Focus on security and amenities.`
    };

    return advice[propertyType] || `Consider market research and professional advice for ${propertyType} investments in ${location}.`;
  }
}

module.exports = new AIService();