// backend/ai/searchEnhancer.js
const LanguageProcessor = require('./languageProcessor');
const natural = require('natural');
const { TfIdf, WordNet } = natural;

class SearchEnhancer {
  constructor() {
    this.languageProcessor = LanguageProcessor;
    this.tfidf = new TfIdf();
    this.initializeSearchCorpus();
  }

  initializeSearchCorpus() {
    // Sample property descriptions for TF-IDF training
    const sampleDescriptions = [
      "Beautiful modern apartment in Bole with 3 bedrooms and 2 bathrooms",
      "Spacious family house in Adama with garden and parking",
      "Luxury villa in Hawassa with swimming pool and mountain view",
      "Commercial property in Merkato suitable for retail business",
      "Affordable studio apartment in Piassa with utilities included",
      "Newly renovated condo in Kasanchis with security and gym",
      "Traditional house in Gondar with large garden and garage",
      "Office space in Mexico area with high-speed internet",
      "Land plot in Bahir Dar with development potential",
      "Furnished apartment in Dire Dawa with balcony and city view"
    ];

    sampleDescriptions.forEach(desc => {
      this.tfidf.addDocument(desc);
    });
  }

  // Enhance search query with semantic understanding
  async enhanceSearchQuery(query, userPreferences = {}) {
    try {
      let enhancedQuery = query.toLowerCase().trim();
      
      // Step 1: Expand with synonyms
      enhancedQuery = this.languageProcessor.expandQueryWithSynonyms(enhancedQuery);
      
      // Step 2: Extract and process entities
      const entities = this.extractSearchEntities(enhancedQuery);
      
      // Step 3: Apply user preferences
      if (userPreferences.preferredLocations) {
        enhancedQuery = this.applyLocationPreferences(enhancedQuery, userPreferences.preferredLocations);
      }
      
      if (userPreferences.propertyType) {
        enhancedQuery = this.applyTypePreferences(enhancedQuery, userPreferences.propertyType);
      }
      
      // Step 4: Add related terms using TF-IDF
      const relatedTerms = this.getRelatedTerms(enhancedQuery);
      enhancedQuery += ' ' + relatedTerms.join(' ');
      
      // Step 5: Remove noise and normalize
      enhancedQuery = this.normalizeQuery(enhancedQuery);
      
      return {
        originalQuery: query,
        enhancedQuery: enhancedQuery.trim(),
        entities,
        confidence: this.calculateQueryConfidence(enhancedQuery)
      };
    } catch (error) {
      console.error('Search enhancement error:', error);
      return {
        originalQuery: query,
        enhancedQuery: query,
        entities: {},
        confidence: 0.5
      };
    }
  }

  extractSearchEntities(query) {
    const entities = {
      locations: [],
      propertyTypes: [],
      features: [],
      priceRange: null,
      bedrooms: null,
      bathrooms: null
    };

    // Extract locations
    entities.locations = this.languageProcessor.extractLocations(query);
    
    // Extract property types
    const typePatterns = {
      apartment: /\b(apartment|flat|condo|studio|loft)\b/gi,
      house: /\b(house|home|villa|bungalow|townhouse)\b/gi,
      commercial: /\b(commercial|office|retail|shop|warehouse)\b/gi,
      land: /\b(land|plot|lot)\b/gi
    };
    
    Object.entries(typePatterns).forEach(([type, pattern]) => {
      if (query.match(pattern)) {
        entities.propertyTypes.push(type);
      }
    });
    
    // Extract numeric features
    const bedroomMatch = query.match(/\b(\d+)\s*(bedroom|bed|br)\b/i);
    if (bedroomMatch) {
      entities.bedrooms = parseInt(bedroomMatch[1]);
    }
    
    const bathroomMatch = query.match(/\b(\d+)\s*(bathroom|bath|ba)\b/i);
    if (bathroomMatch) {
      entities.bathrooms = parseInt(bathroomMatch[1]);
    }
    
    // Extract price range
    const priceMatches = query.match(/\$?(\d+)\s*(k|thousand)?\s*-\s*\$?(\d+)\s*(k|thousand)?/i) ||
                        query.match(/\$?(\d+)\s*(k|thousand)\s*\+\s*/i) ||
                        query.match(/\$?(\d+)\s*\+\s*/i);
    
    if (priceMatches) {
      entities.priceRange = this.parsePriceRange(priceMatches);
    }
    
    // Extract features
    const featureKeywords = ['furnished', 'parking', 'pool', 'garden', 'modern', 'luxury', 'secure'];
    featureKeywords.forEach(keyword => {
      if (query.includes(keyword)) {
        entities.features.push(keyword);
      }
    });
    
    return entities;
  }

  parsePriceRange(priceMatches) {
    if (priceMatches[1] && priceMatches[3]) {
      // Range like "1000-2000"
      let min = parseInt(priceMatches[1]);
      let max = parseInt(priceMatches[3]);
      
      if (priceMatches[2] === 'k' || priceMatches[4] === 'k') {
        min *= 1000;
        max *= 1000;
      }
      
      return { min, max };
    } else if (priceMatches[1] && (priceMatches[2] === 'k' || priceMatches[2] === '+')) {
      // Single value like "100k" or "1000+"
      let value = parseInt(priceMatches[1]);
      
      if (priceMatches[2] === 'k') {
        value *= 1000;
      }
      
      return priceMatches[2] === '+' ? { min: value } : { max: value };
    }
    
    return null;
  }

  applyLocationPreferences(query, preferredLocations) {
    if (preferredLocations.length === 0) return query;
    
    // Check if query already contains locations
    const existingLocations = this.languageProcessor.extractLocations(query);
    
    if (existingLocations.length === 0) {
      // Add preferred location to query
      return query + ' ' + preferredLocations[0];
    }
    
    return query;
  }

  applyTypePreferences(query, preferredType) {
    const existingTypes = this.extractSearchEntities(query).propertyTypes;
    
    if (existingTypes.length === 0 && preferredType) {
      return query + ' ' + preferredType;
    }
    
    return query;
  }

  getRelatedTerms(query, maxTerms = 5) {
    const relatedTerms = new Set();
    const tokens = this.languageProcessor.preprocessText(query);
    
    tokens.forEach(token => {
      // Get similar terms from TF-IDF
      this.tfidf.listTerms(0).forEach(term => {
        if (this.isSemanticallySimilar(token, term.term) && term.tfidf > 0.1) {
          relatedTerms.add(term.term);
        }
      });
    });
    
    return Array.from(relatedTerms).slice(0, maxTerms);
  }

  isSemanticallySimilar(term1, term2) {
    // Simple semantic similarity based on shared characters and length
    if (term1 === term2) return true;
    
    const longer = term1.length > term2.length ? term1 : term2;
    const shorter = term1.length > term2.length ? term2 : term1;
    
    // Check if one term contains the other
    if (longer.includes(shorter) && shorter.length > 2) {
      return true;
    }
    
    // Check character overlap
    const overlap = this.calculateOverlap(term1, term2);
    return overlap > 0.6;
  }

  calculateOverlap(str1, str2) {
    const set1 = new Set(str1.split(''));
    const set2 = new Set(str2.split(''));
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size;
  }

  normalizeQuery(query) {
    // Remove extra spaces
    let normalized = query.replace(/\s+/g, ' ');
    
    // Remove common noise words
    const noiseWords = ['looking for', 'i need', 'want to', 'searching for', 'find'];
    noiseWords.forEach(noise => {
      normalized = normalized.replace(new RegExp(noise, 'gi'), '');
    });
    
    // Remove duplicate words
    const words = normalized.split(' ');
    const uniqueWords = [...new Set(words)];
    
    return uniqueWords.join(' ').trim();
  }

  calculateQueryConfidence(query) {
    const entities = this.extractSearchEntities(query);
    let confidence = 0.5; // Base confidence
    
    // Boost confidence for specific entities
    if (entities.locations.length > 0) confidence += 0.2;
    if (entities.propertyTypes.length > 0) confidence += 0.15;
    if (entities.bedrooms || entities.bathrooms) confidence += 0.1;
    if (entities.priceRange) confidence += 0.05;
    
    // Penalize very short queries
    const wordCount = query.split(' ').length;
    if (wordCount < 3) confidence -= 0.2;
    
    return Math.min(Math.max(confidence, 0.1), 1.0);
  }

  // Generate search filters from enhanced query
  generateSearchFilters(enhancedQuery) {
    const entities = this.extractSearchEntities(enhancedQuery);
    const filters = {};
    
    if (entities.locations.length > 0) {
      filters['location.city'] = { $in: entities.locations };
    }
    
    if (entities.propertyTypes.length > 0) {
      filters.type = { $in: entities.propertyTypes };
    }
    
    if (entities.bedrooms) {
      filters['features.bedrooms'] = { $gte: entities.bedrooms };
    }
    
    if (entities.bathrooms) {
      filters['features.bathrooms'] = { $gte: entities.bathrooms };
    }
    
    if (entities.priceRange) {
      if (entities.priceRange.min && entities.priceRange.max) {
        filters['price.amount'] = {
          $gte: entities.priceRange.min,
          $lte: entities.priceRange.max
        };
      } else if (entities.priceRange.min) {
        filters['price.amount'] = { $gte: entities.priceRange.min };
      } else if (entities.priceRange.max) {
        filters['price.amount'] = { $lte: entities.priceRange.max };
      }
    }
    
    if (entities.features.length > 0) {
      filters['features.amenities'] = { $in: entities.features };
    }
    
    return filters;
  }

  // Personalize search based on user behavior
  personalizeSearch(searchParams, userBehavior = {}) {
    const personalized = { ...searchParams };
    
    // Boost recently viewed locations
    if (userBehavior.recentlyViewedLocations) {
      personalized.locationBoost = userBehavior.recentlyViewedLocations;
    }
    
    // Adjust price range based on user's typical budget
    if (userBehavior.averageBudget) {
      if (!personalized.priceRange) {
        personalized.priceRange = {
          min: Math.max(0, userBehavior.averageBudget * 0.7),
          max: userBehavior.averageBudget * 1.3
        };
      }
    }
    
    // Prioritize property types based on user history
    if (userBehavior.preferredPropertyTypes) {
      personalized.typePreference = userBehavior.preferredPropertyTypes;
    }
    
    return personalized;
  }

  // Calculate search relevance score for a property
  calculateRelevanceScore(property, searchParams, userBehavior = {}) {
    let score = 0;
    
    // Location match (highest weight)
    if (searchParams.location && property.location.city.toLowerCase().includes(searchParams.location.toLowerCase())) {
      score += 40;
    }
    
    // Property type match
    if (searchParams.type && property.type === searchParams.type) {
      score += 20;
    }
    
    // Price relevance
    if (searchParams.priceRange) {
      const propertyPrice = property.price.amount;
      const { min, max } = searchParams.priceRange;
      
      if (min && max && propertyPrice >= min && propertyPrice <= max) {
        score += 15;
      } else if (min && propertyPrice >= min) {
        score += 10;
      } else if (max && propertyPrice <= max) {
        score += 10;
      }
    }
    
    // Feature matches
    if (searchParams.features) {
      const matchingFeatures = property.features.amenities.filter(feature =>
        searchParams.features.includes(feature)
      );
      score += matchingFeatures.length * 5;
    }
    
    // Bedroom/bathroom match
    if (searchParams.bedrooms && property.features.bedrooms >= searchParams.bedrooms) {
      score += 5;
    }
    
    if (searchParams.bathrooms && property.features.bathrooms >= searchParams.bathrooms) {
      score += 5;
    }
    
    // Recency boost
    const daysOld = (new Date() - new Date(property.createdAt)) / (1000 * 60 * 60 * 24);
    if (daysOld < 7) score += 10; // New listings
    if (daysOld < 1) score += 5;  // Listed today
    
    // User behavior adjustments
    if (userBehavior.preferredLocations && userBehavior.preferredLocations.includes(property.location.city)) {
      score += 10;
    }
    
    return Math.min(score, 100);
  }
}

module.exports = new SearchEnhancer();