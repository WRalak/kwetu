// backend/ai/languageProcessor.js
const natural = require('natural');
const { WordTokenizer, SentimentAnalyzer, PorterStemmer } = natural;
const stopword = require('stopword');
const franc = require('franc');

class LanguageProcessor {
  constructor() {
    this.tokenizer = new WordTokenizer();
    this.stemmer = PorterStemmer;
    this.sentiment = new SentimentAnalyzer('English', PorterStemmer, 'afinn');
    
    // Initialize with real estate specific terms
    this.initializeRealEstateLexicon();
  }

  initializeRealEstateLexicon() {
    this.realEstateTerms = new Set([
      // Property types
      'apartment', 'condo', 'flat', 'house', 'villa', 'mansion', 'bungalow',
      'townhouse', 'studio', 'loft', 'duplex', 'triplex', 'penthouse',
      'commercial', 'retail', 'office', 'warehouse', 'land', 'plot',
      
      // Features and amenities
      'bedroom', 'bathroom', 'kitchen', 'living', 'dining', 'garage',
      'parking', 'pool', 'garden', 'balcony', 'terrace', 'patio',
      'furnished', 'unfurnished', 'modern', 'renovated', 'spacious',
      'cozy', 'luxury', 'premium', 'affordable', 'secure', 'gated',
      
      // Locations
      'downtown', 'uptown', 'suburb', 'neighborhood', 'district',
      'central', 'prime', 'waterfront', 'hills', 'valley',
      
      // Transactions
      'rent', 'lease', 'sale', 'buy', 'purchase', 'invest', 'mortgage',
      'deposit', 'commission', 'negotiable', 'price', 'value'
    ]);

    // Synonyms mapping for search enhancement
    this.synonyms = {
      'apartment': ['flat', 'condo', 'unit'],
      'house': ['home', 'residence', 'bungalow'],
      'villa': ['mansion', 'estate'],
      'cheap': ['affordable', 'budget', 'economical', 'low-cost'],
      'expensive': ['premium', 'luxury', 'high-end', 'costly'],
      'big': ['large', 'spacious', 'roomy', 'expansive'],
      'small': ['compact', 'cozy', 'modest'],
      'near': ['close', 'adjacent', 'proximate'],
      'modern': ['contemporary', 'recent', 'new'],
      'old': ['vintage', 'classic', 'traditional']
    };
  }

  // Detect language of text
  detectLanguage(text) {
    try {
      const langCode = franc(text, { minLength: 3 });
      const languageMap = {
        'eng': 'en',
        'amh': 'am',
        'swa': 'sw',
        'fra': 'fr',
        'deu': 'de'
      };
      return languageMap[langCode] || 'en';
    } catch (error) {
      console.error('Language detection error:', error);
      return 'en';
    }
  }

  // Tokenize and preprocess text
  preprocessText(text, language = 'en') {
    try {
      // Convert to lowercase
      const lowerText = text.toLowerCase();
      
      // Tokenize
      let tokens = this.tokenizer.tokenize(lowerText);
      
      // Remove stop words based on language
      tokens = this.removeStopWords(tokens, language);
      
      // Stem tokens
      tokens = tokens.map(token => this.stemmer.stem(token));
      
      // Remove duplicates and empty tokens
      tokens = [...new Set(tokens)].filter(token => token && token.length > 1);
      
      return tokens;
    } catch (error) {
      console.error('Text preprocessing error:', error);
      return [];
    }
  }

  removeStopWords(tokens, language) {
    const stopWords = {
      'en': ['a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'],
      'am': ['እና', 'ወደ', 'ከ', 'በ', 'ላይ', 'በኩል', 'እስከ', 'ለ', 'ውስጥ'],
      'sw': ['na', 'kwa', 'katika', 'ya', 'kwa', 'hadi', 'mpaka', 'kwenye']
    };
    
    const languageStopWords = stopWords[language] || stopWords['en'];
    return tokens.filter(token => !languageStopWords.includes(token));
  }

  // Extract key phrases from property description
  extractKeyPhrases(text, maxPhrases = 10) {
    try {
      const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const phrases = [];
      
      sentences.forEach(sentence => {
        const tokens = this.preprocessText(sentence);
        const meaningfulTokens = tokens.filter(token => 
          this.realEstateTerms.has(token) || token.length > 3
        );
        
        if (meaningfulTokens.length >= 2) {
          // Create bi-grams and tri-grams
          for (let i = 0; i < meaningfulTokens.length - 1; i++) {
            const bigram = `${meaningfulTokens[i]} ${meaningfulTokens[i + 1]}`;
            if (this.isMeaningfulPhrase(bigram)) {
              phrases.push(bigram);
            }
          }
          
          for (let i = 0; i < meaningfulTokens.length - 2; i++) {
            const trigram = `${meaningfulTokens[i]} ${meaningfulTokens[i + 1]} ${meaningfulTokens[i + 2]}`;
            if (this.isMeaningfulPhrase(trigram)) {
              phrases.push(trigram);
            }
          }
        }
      });
      
      // Score phrases by frequency and relevance
      const phraseScores = {};
      phrases.forEach(phrase => {
        phraseScores[phrase] = (phraseScores[phrase] || 0) + 1;
        // Boost score for real estate terms
        if (this.containsRealEstateTerm(phrase)) {
          phraseScores[phrase] += 2;
        }
      });
      
      // Return top phrases
      return Object.entries(phraseScores)
        .sort(([,a], [,b]) => b - a)
        .slice(0, maxPhrases)
        .map(([phrase]) => phrase);
    } catch (error) {
      console.error('Key phrase extraction error:', error);
      return [];
    }
  }

  isMeaningfulPhrase(phrase) {
    const meaninglessPhrases = [
      'this property', 'the property', 'is located', 'has been', 'will be',
      'can be', 'there is', 'there are', 'you will', 'we have'
    ];
    
    return !meaninglessPhrases.includes(phrase.toLowerCase()) && 
           phrase.split(' ').length > 1;
  }

  containsRealEstateTerm(phrase) {
    return phrase.split(' ').some(word => this.realEstateTerms.has(word));
  }

  // Analyze sentiment of property description
  analyzeSentiment(text) {
    try {
      const tokens = this.preprocessText(text);
      const score = this.sentiment.getSentiment(tokens);
      
      if (score > 0.1) return { score, label: 'positive' };
      if (score < -0.1) return { score, label: 'negative' };
      return { score, label: 'neutral' };
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return { score: 0, label: 'neutral' };
    }
  }

  // Expand search query with synonyms
  expandQueryWithSynonyms(query) {
    const tokens = this.preprocessText(query);
    const expandedTokens = new Set(tokens);
    
    tokens.forEach(token => {
      if (this.synonyms[token]) {
        this.synonyms[token].forEach(synonym => {
          expandedTokens.add(synonym);
        });
      }
    });
    
    return Array.from(expandedTokens).join(' ');
  }

  // Extract location entities from text
  extractLocations(text) {
    const locationPatterns = [
      // Ethiopian cities
      /\b(addis ababa|addis|addis abeba)\b/gi,
      /\b(dire dawa|dire dawaa)\b/gi,
      /\b(bahir dar|bahirdar)\b/gi,
      /\b(hawassa|awasa)\b/gi,
      /\b(mekele|mekelle)\b/gi,
      /\b(adama|nazareth)\b/gi,
      /\b(gondar|gonder)\b/gi,
      /\b(jimma|jima)\b/gi,
      /\b(dessie|dese)\b/gi,
      /\b(harar|harer)\b/gi,
      
      // Neighborhood patterns
      /\b(bole|kasanchis|mexico|piassa|merkato)\b/gi,
      /\b(\w+\s*(area|district|neighborhood|suburb))\b/gi
    ];
    
    const locations = new Set();
    
    locationPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => locations.add(match.toLowerCase().trim()));
      }
    });
    
    return Array.from(locations);
  }

  // Extract property features from description
  extractFeatures(text) {
    const featurePatterns = {
      bedrooms: /\b(\d+)\s*(bedroom|bed|br|beds)\b/gi,
      bathrooms: /\b(\d+)\s*(bathroom|bath|ba|baths)\b/gi,
      area: /\b(\d+)\s*(sq\s*ft|sq\s*m|square\s*feet|square\s*meters?)\b/gi,
      parking: /\b(parking|garage|car\s*space)\b/gi,
      furnished: /\b(furnished|unfurnished)\b/gi,
      pool: /\b(pool|swimming)\b/gi,
      garden: /\b(garden|yard|lawn)\b/gi
    };
    
    const features = {};
    
    Object.entries(featurePatterns).forEach(([feature, pattern]) => {
      const matches = text.match(pattern);
      if (matches) {
        features[feature] = matches[0].toLowerCase();
        
        // Extract numbers for bedrooms, bathrooms, area
        if (['bedrooms', 'bathrooms', 'area'].includes(feature)) {
          const numberMatch = matches[0].match(/\d+/);
          if (numberMatch) {
            features[`${feature}Count`] = parseInt(numberMatch[0]);
          }
        }
      }
    });
    
    return features;
  }

  // Calculate text complexity score
  calculateComplexity(text) {
    try {
      const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const words = text.split(/\s+/).filter(w => w.length > 0);
      
      if (sentences.length === 0 || words.length === 0) return 0;
      
      const avgSentenceLength = words.length / sentences.length;
      const avgWordLength = words.join('').length / words.length;
      
      // Unique words ratio
      const uniqueWords = new Set(words.map(w => w.toLowerCase()));
      const uniqueRatio = uniqueWords.size / words.length;
      
      // Complexity score (simplified)
      const complexity = (avgSentenceLength * 0.4) + (avgWordLength * 0.3) + (uniqueRatio * 0.3);
      
      return Math.min(complexity, 10); // Normalize to 0-10 scale
    } catch (error) {
      console.error('Complexity calculation error:', error);
      return 0;
    }
  }

  // Generate tags from property description
  generateTags(text, maxTags = 15) {
    try {
      const keyPhrases = this.extractKeyPhrases(text, maxTags * 2);
      const locations = this.extractLocations(text);
      const features = this.extractFeatures(text);
      
      let tags = [...keyPhrases, ...locations];
      
      // Add feature-based tags
      Object.entries(features).forEach(([feature, value]) => {
        if (feature.includes('Count')) {
          tags.push(value);
        } else if (typeof value === 'string') {
          tags.push(value);
        }
      });
      
      // Remove duplicates and limit
      tags = [...new Set(tags)].slice(0, maxTags);
      
      return tags.map(tag => tag.toLowerCase().replace(/\s+/g, '_'));
    } catch (error) {
      console.error('Tag generation error:', error);
      return [];
    }
  }
}

module.exports = new LanguageProcessor();