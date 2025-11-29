const mongoose = require('mongoose');

const agentProfileSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true 
  },
  company: {
    name: String,
    logo: String,
    description: String,
    founded: Number,
    website: String
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true
  },
  specialization: [{
    type: String,
    enum: [
      'residential', 'commercial', 'luxury', 'apartments', 
      'villas', 'land', 'rental', 'sales', 'consultation'
    ]
  }],
  experience: {
    years: { type: Number, default: 0 },
    description: String,
    certifications: [String]
  },
  portfolio: [{
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    description: String,
    completionDate: Date
  }],
  socialMedia: {
    website: String,
    facebook: String,
    linkedin: String,
    twitter: String,
    instagram: String
  },
  contact: {
    officePhone: String,
    mobilePhone: String,
    whatsapp: String,
    telegram: String,
    skype: String
  },
  officeAddress: {
    street: String,
    city: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  ratings: {
    average: { 
      type: Number, 
      default: 0,
      min: 0,
      max: 5
    },
    count: { type: Number, default: 0 },
    reviews: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating: { 
        type: Number, 
        required: true,
        min: 1,
        max: 5
      },
      comment: String,
      createdAt: { type: Date, default: Date.now }
    }]
  },
  fees: {
    commission: { type: Number, default: 5 },
    consultationFee: { type: Number, default: 0 }
  },
  statistics: {
    totalProperties: { type: Number, default: 0 },
    activeProperties: { type: Number, default: 0 },
    soldProperties: { type: Number, default: 0 },
    rentedProperties: { type: Number, default: 0 }
  },
  isVerified: { type: Boolean, default: false },
  verificationDate: Date,
  featured: { type: Boolean, default: false },
  languages: [String],
  bio: String,
  achievements: [{
    title: String,
    description: String,
    year: Number
  }]
}, { 
  timestamps: true 
});

// Indexes
agentProfileSchema.index({ user: 1 });
agentProfileSchema.index({ 'ratings.average': -1 });
agentProfileSchema.index({ isVerified: 1 });
agentProfileSchema.index({ featured: -1 });
agentProfileSchema.index({ specialization: 1 });

// Virtual for full company info
agentProfileSchema.virtual('companyInfo').get(function() {
  return {
    name: this.company.name,
    logo: this.company.logo,
    description: this.company.description
  };
});

// Method to update ratings
agentProfileSchema.methods.updateRatings = function() {
  if (this.ratings.reviews.length === 0) {
    this.ratings.average = 0;
    this.ratings.count = 0;
    return;
  }

  const total = this.ratings.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.ratings.average = total / this.ratings.reviews.length;
  this.ratings.count = this.ratings.reviews.length;
};

// Pre-save middleware to update ratings
agentProfileSchema.pre('save', function(next) {
  if (this.ratings.reviews && this.isModified('ratings.reviews')) {
    this.updateRatings();
  }
  next();
});

module.exports = mongoose.model('AgentProfile', agentProfileSchema);