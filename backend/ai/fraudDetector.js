// backend/ai/fraudDetector.js
const LanguageProcessor = require('./languageProcessor');
const natural = require('natural');
const { BayesClassifier } = natural;

class FraudDetector {
  constructor() {
    this.languageProcessor = LanguageProcessor;
    this.classifier = new BayesClassifier();
    this.initializeClassifier();
    
    // Fraud patterns and rules
    this.fraudPatterns = {
      suspiciousPhrases: [
        'wire transfer', 'western union', 'moneygram', 'paypal friends',
        'cash only', 'no contract', 'urgent sale', 'must sell quickly',
        'below market', 'too good to be true', 'act now', 'limited time',
        'secret deal', 'hidden gem', 'distress sale', 'bank draft only',
        'no agents', 'private owner', 'owner abroad', 'relocating urgently'
      ],
      
      pricePatterns: {
        extremelyLow: 0.3, // 30% below market average
        inconsistent: 0.8   // 80% variation in similar listings
      },
      
      contactPatterns: [
        /(\+?(\d{1,3})?[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/g, // Phone numbers
        /\S+@\S+\.\S+/g, // Email addresses
        /(http|https):\/\/[^\s]+/g // URLs
      ],
      
      locationPatterns: [
        'fake address', 'virtual tour only', 'no physical viewing',
        'owner overseas', 'currently abroad'
      ]
    };
  }

  initializeClassifier() {
    // Training data for fraud classification
    const trainingData = [
      // Fraudulent examples
      { text: "Urgent sale! Must sell quickly. Wire transfer only.", category: "fraudulent" },
      { text: "Beautiful house below market price. Cash only deal.", category: "fraudulent" },
      { text: "Owner abroad, contact via email only. No physical viewing.", category: "fraudulent" },
      { text: "Too good to be true price. Act now limited time offer.", category: "fraudulent" },
      { text: "Secret deal available. Western union payment accepted.", category: "fraudulent" },
      
      // Legitimate examples
      { text: "Modern apartment in good condition. Contact for viewing.", category: "legitimate" },
      { text: "Spacious family home with garden. Available for rent.", category: "legitimate" },
      { text: "Commercial property in prime location. Serious inquiries only.", category: "legitimate" },
      { text: "Well-maintained villa with pool. Mortgage possible.", category: "legitimate" },
      { text: "New construction apartment with amenities. Bank financing available.", category: "legitimate" }
    ];

    trainingData.forEach(item => {
      this.classifier.addDocument(item.text, item.category);
    });

    this.classifier.train();
  }

  // Comprehensive fraud detection for property listing
  async detectPropertyFraud(propertyData, marketData = {}) {
    try {
      const analysis = {
        isSuspicious: false,
        confidence: 0,
        riskLevel: 'low', // low, medium, high
        redFlags: [],
        warnings: [],
        recommendations: []
      };

      // Analyze description content
      const descriptionAnalysis = this.analyzeDescription(propertyData.description);
      analysis.redFlags.push(...descriptionAnalysis.redFlags);
      analysis.warnings.push(...descriptionAnalysis.warnings);

      // Analyze price
      const priceAnalysis = this.analyzePrice(propertyData.price, marketData);
      analysis.redFlags.push(...priceAnalysis.redFlags);
      analysis.warnings.push(...priceAnalysis.warnings);

      // Analyze contact information
      const contactAnalysis = this.analyzeContactInfo(propertyData);
      analysis.redFlags.push(...contactAnalysis.redFlags);
      analysis.warnings.push(...contactAnalysis.warnings);

      // Analyze images and media
      const mediaAnalysis = this.analyzeMedia(propertyData.media);
      analysis.redFlags.push(...mediaAnalysis.redFlags);
      analysis.warnings.push(...mediaAnalysis.warnings);

      // Analyze location data
      const locationAnalysis = this.analyzeLocation(propertyData.location);
      analysis.redFlags.push(...locationAnalysis.redFlags);
      analysis.warnings.push(...locationAnalysis.warnings);

      // Calculate overall risk score
      analysis.confidence = this.calculateRiskScore(analysis);
      analysis.riskLevel = this.determineRiskLevel(analysis.confidence);
      analysis.isSuspicious = analysis.confidence > 0.7;

      // Generate recommendations
      analysis.recommendations = this.generateRecommendations(analysis);

      return analysis;
    } catch (error) {
      console.error('Fraud detection error:', error);
      return {
        isSuspicious: false,
        confidence: 0,
        riskLevel: 'low',
        redFlags: ['Analysis failed'],
        warnings: [],
        recommendations: ['Manual review recommended']
      };
    }
  }

  analyzeDescription(description) {
    const analysis = { redFlags: [], warnings: [] };
    
    if (!description || description.length < 10) {
      analysis.redFlags.push('Description too short or missing');
      return analysis;
    }

    const text = description.toLowerCase();
    
    // Check for suspicious phrases
    this.fraudPatterns.suspiciousPhrases.forEach(phrase => {
      if (text.includes(phrase.toLowerCase())) {
        analysis.redFlags.push(`Suspicious phrase detected: "${phrase}"`);
      }
    });

    // Check for excessive capitalization
    const words = text.split(' ');
    const capitalizedWords = words.filter(word => 
      word === word.toUpperCase() && word.length > 1
    );
    const capitalizationRatio = capitalizedWords.length / words.length;
    
    if (capitalizationRatio > 0.3) {
      analysis.redFlags.push('Excessive capitalization detected');
    }

    // Check for contact information in description
    this.fraudPatterns.contactPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches && matches.length > 1) {
        analysis.redFlags.push('Multiple contact methods in description');
      }
    });

    // Check description length anomalies
    if (description.length > 2000) {
      analysis.warnings.push('Unusually long description');
    }

    if (description.length < 50) {
      analysis.warnings.push('Very short description');
    }

    // Use classifier for text analysis
    try {
      const classification = this.classifier.classify(description);
      if (classification === 'fraudulent') {
        analysis.redFlags.push('AI classification: potentially fraudulent content');
      }
    } catch (error) {
      // Classifier might fail on very short text
    }

    return analysis;
  }

  analyzePrice(priceData, marketData) {
    const analysis = { redFlags: [], warnings: [] };
    const price = priceData.amount;

    if (!price || price <= 0) {
      analysis.redFlags.push('Invalid price');
      return analysis;
    }

    // Check if price is extremely low compared to market average
    if (marketData.averagePrice) {
      const priceRatio = price / marketData.averagePrice;
      
      if (priceRatio < this.fraudPatterns.pricePatterns.extremelyLow) {
        analysis.redFlags.push(`Price is ${Math.round((1 - priceRatio) * 100)}% below market average`);
      } else if (priceRatio > 2) {
        analysis.warnings.push('Price significantly above market average');
      }
    }

    // Check for round numbers (might indicate fake pricing)
    if (price % 1000 === 0 && price > 10000) {
      analysis.warnings.push('Suspiciously round price number');
    }

    return analysis;
  }

  analyzeContactInfo(propertyData) {
    const analysis = { redFlags: [], warnings: [] };

    // Check if contact information seems incomplete
    if (!propertyData.contact) {
      analysis.redFlags.push('No contact information provided');
      return analysis;
    }

    const { showPhone, showEmail, showWhatsApp } = propertyData.contact;

    if (!showPhone && !showEmail && !showWhatsApp) {
      analysis.redFlags.push('No contact methods enabled');
    }

    // Check for temporary email domains
    if (propertyData.owner && propertyData.owner.email) {
      const tempEmailDomains = [
        'tempmail.com', 'guerrillamail.com', 'mailinator.com',
        '10minutemail.com', 'throwawaymail.com', 'yopmail.com'
      ];
      
      const emailDomain = propertyData.owner.email.split('@')[1];
      if (tempEmailDomains.some(domain => emailDomain.includes(domain))) {
        analysis.redFlags.push('Temporary email address detected');
      }
    }

    return analysis;
  }

  analyzeMedia(mediaData) {
    const analysis = { redFlags: [], warnings: [] };

    if (!mediaData.images || mediaData.images.length === 0) {
      analysis.redFlags.push('No property images provided');
      return analysis;
    }

    // Check image count
    if (mediaData.images.length < 3) {
      analysis.warnings.push('Few property images provided');
    }

    if (mediaData.images.length > 20) {
      analysis.warnings.push('Unusually high number of images');
    }

    // Check for stock photo patterns (simplified check)
    const stockPhotoIndicators = [
      'watermark', 'shutterstock', 'getty', 'istock', 'stockphoto'
    ];

    mediaData.images.forEach((image, index) => {
      if (image.url) {
        stockPhotoIndicators.forEach(indicator => {
          if (image.url.toLowerCase().includes(indicator)) {
            analysis.redFlags.push(`Possible stock photo detected in image ${index + 1}`);
          }
        });
      }
    });

    return analysis;
  }

  analyzeLocation(locationData) {
    const analysis = { redFlags: [], warnings: [] };

    if (!locationData) {
      analysis.redFlags.push('No location data provided');
      return analysis;
    }

    // Check for incomplete address
    if (!locationData.address || locationData.address.length < 10) {
      analysis.warnings.push('Address seems incomplete');
    }

    // Check coordinates validity
    if (locationData.coordinates) {
      const { lat, lng } = locationData.coordinates;
      
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        analysis.redFlags.push('Invalid geographic coordinates');
      }
      
      // Check if coordinates are in the middle of nowhere (simplified)
      if (lat === 0 && lng === 0) {
        analysis.redFlags.push('Suspicious default coordinates');
      }
    }

    // Check for vague location descriptions
    const vagueLocations = ['city center', 'downtown', 'main area', 'good location'];
    if (locationData.address) {
      vagueLocations.forEach(vague => {
        if (locationData.address.toLowerCase().includes(vague)) {
          analysis.warnings.push('Vague location description');
        }
      });
    }

    return analysis;
  }

  calculateRiskScore(analysis) {
    let score = 0;
    
    // Red flags contribute more to the score
    analysis.redFlags.forEach(flag => {
      if (flag.includes('Suspicious phrase')) score += 0.3;
      else if (flag.includes('Excessive capitalization')) score += 0.2;
      else if (flag.includes('contact information')) score += 0.25;
      else if (flag.includes('Price')) score += 0.4;
      else if (flag.includes('stock photo')) score += 0.3;
      else if (flag.includes('coordinates')) score += 0.35;
      else score += 0.2; // Default red flag weight
    });
    
    // Warnings contribute less
    analysis.warnings.forEach(warning => {
      if (warning.includes('price')) score += 0.15;
      else if (warning.includes('images')) score += 0.1;
      else if (warning.includes('location')) score += 0.1;
      else score += 0.05; // Default warning weight
    });
    
    return Math.min(score, 1.0);
  }

  determineRiskLevel(confidence) {
    if (confidence >= 0.7) return 'high';
    if (confidence >= 0.4) return 'medium';
    return 'low';
  }

  generateRecommendations(analysis) {
    const recommendations = [];
    
    if (analysis.redFlags.length > 0) {
      recommendations.push('Manual review required before approval');
    }
    
    if (analysis.warnings.includes('Few property images provided')) {
      recommendations.push('Request more property images from the lister');
    }
    
    if (analysis.warnings.includes('Vague location description')) {
      recommendations.push('Verify exact property location');
    }
    
    if (analysis.redFlags.some(flag => flag.includes('Price'))) {
      recommendations.push('Verify property price with market comparables');
    }
    
    if (analysis.redFlags.some(flag => flag.includes('contact'))) {
      recommendations.push('Verify lister contact information');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Listing appears legitimate - proceed with standard verification');
    }
    
    return recommendations;
  }

  // Detect user account fraud
  detectUserFraud(userData, behaviorData = {}) {
    const analysis = {
      isSuspicious: false,
      riskFactors: [],
      recommendations: []
    };

    // Check registration patterns
    if (behaviorData.registrationDate) {
      const registrationAge = (new Date() - new Date(behaviorData.registrationDate)) / (1000 * 60 * 60 * 24);
      
      if (registrationAge < 1) {
        analysis.riskFactors.push('Recently registered account');
      }
    }

    // Check posting frequency
    if (behaviorData.propertiesListed > 10 && behaviorData.accountAgeDays < 7) {
      analysis.riskFactors.push('High posting frequency for new account');
    }

    // Check contact information consistency
    if (userData.profile) {
      if (!userData.profile.phone || userData.profile.phone.length < 10) {
        analysis.riskFactors.push('Incomplete phone number');
      }
      
      if (!userData.verification.isVerified) {
        analysis.riskFactors.push('Unverified account');
      }
    }

    analysis.isSuspicious = analysis.riskFactors.length >= 2;
    
    if (analysis.isSuspicious) {
      analysis.recommendations.push('Enhanced verification required');
      analysis.recommendations.push('Monitor account activity closely');
    }

    return analysis;
  }

  // Monitor real-time fraud patterns
  monitorRealTimePatterns(activityData) {
    const patterns = {
      rapidPosting: this.detectRapidPosting(activityData),
      locationHopping: this.detectLocationHopping(activityData),
      priceManipulation: this.detectPriceManipulation(activityData)
    };

    return patterns;
  }

  detectRapidPosting(activityData) {
    if (!activityData.postingHistory || activityData.postingHistory.length < 2) {
      return { detected: false, confidence: 0 };
    }

    const recentPosts = activityData.postingHistory
      .filter(post => (new Date() - new Date(post.timestamp)) < 24 * 60 * 60 * 1000)
      .length;

    return {
      detected: recentPosts > 5,
      confidence: Math.min(recentPosts / 10, 1.0),
      message: recentPosts > 5 ? `Rapid posting detected: ${recentPosts} posts in 24 hours` : null
    };
  }

  detectLocationHopping(activityData) {
    if (!activityData.locations || activityData.locations.length < 2) {
      return { detected: false, confidence: 0 };
    }

    const uniqueLocations = new Set(activityData.locations);
    const locationChanges = activityData.locations.length - 1;
    
    return {
      detected: uniqueLocations.size > 3 && locationChanges > 2,
      confidence: Math.min(uniqueLocations.size / 5, 1.0),
      message: uniqueLocations.size > 3 ? `Multiple locations detected: ${uniqueLocations.size} different areas` : null
    };
  }

  detectPriceManipulation(activityData) {
    if (!activityData.priceHistory || activityData.priceHistory.length < 3) {
      return { detected: false, confidence: 0 };
    }

    const prices = activityData.priceHistory.map(p => p.amount);
    const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const variance = prices.reduce((sum, price) => sum + Math.pow(price - avgPrice, 2), 0) / prices.length;
    
    return {
      detected: variance > Math.pow(avgPrice * 0.5, 2), // High variance
      confidence: Math.min(variance / Math.pow(avgPrice, 2), 1.0),
      message: variance > Math.pow(avgPrice * 0.5, 2) ? 'Unusual price fluctuations detected' : null
    };
  }
}

module.exports = new FraudDetector();