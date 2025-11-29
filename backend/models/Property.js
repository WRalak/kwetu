const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100
  },
  description: { 
    type: String, 
    required: true,
    maxlength: 2000
  },
  price: {
    amount: { 
      type: Number, 
      required: true,
      min: 0
    },
    currency: { 
      type: String, 
      default: 'USD',
      enum: ['USD', 'ETB', 'KES', 'TZS', 'UGX']
    },
    period: { 
      type: String, 
      enum: ['monthly', 'yearly', 'daily', 'one-time'], 
      default: 'monthly' 
    },
    negotiable: { type: Boolean, default: false }
  },
  type: { 
    type: String, 
    enum: ['apartment', 'house', 'villa', 'commercial', 'land', 'office', 'shop'],
    required: true 
  },
  category: {
    type: String,
    enum: ['rent', 'sale', 'lease'],
    required: true
  },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    country: { 
      type: String, 
      default: 'Ethiopia',
      enum: ['Ethiopia', 'Kenya', 'Tanzania', 'Uganda', 'Rwanda']
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    region: { 
      type: String, 
      enum: [
        'addis_ababa', 'dire_dawa', 'bahir_dar', 'hawassa', 'mekele',
        'adama', 'gondar', 'jimma', 'dessie', 'harar', 'other'
      ],
      required: true 
    },
    neighborhood: String,
    zipCode: String
  },
  features: {
    bedrooms: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    area: { type: Number, min: 0 },
    parking: { type: Boolean, default: false },
    furnished: { type: Boolean, default: false },
    amenities: [String],
    yearBuilt: Number,
    floors: Number
  },
  media: {
    images: [{
      url: { type: String, required: true },
      caption: String,
      isPrimary: { type: Boolean, default: false },
      order: { type: Number, default: 0 }
    }],
    videos: [{
      url: String,
      thumbnail: String,
      duration: Number
    }],
    virtualTour: String,
    floorPlans: [{
      url: String,
      caption: String
    }]
  },
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  agent: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'rented', 'sold', 'under_review'], 
    default: 'active' 
  },
  isFeatured: { type: Boolean, default: false },
  featuredExpires: Date,
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  tags: [String],
  availability: {
    availableFrom: Date,
    availableUntil: Date,
    immediate: { type: Boolean, default: false }
  },
  contact: {
    showPhone: { type: Boolean, default: true },
    showEmail: { type: Boolean, default: true },
    showWhatsApp: { type: Boolean, default: true }
  }
}, { 
  timestamps: true 
});

// Indexes for search optimization
propertySchema.index({ 
  'location.city': 'text', 
  'location.region': 'text', 
  title: 'text', 
  description: 'text',
  tags: 'text'
});
propertySchema.index({ 'location.coordinates': '2dsphere' });
propertySchema.index({ status: 1, isFeatured: -1, createdAt: -1 });
propertySchema.index({ 'owner': 1, createdAt: -1 });
propertySchema.index({ category: 1, type: 1 });
propertySchema.index({ 'price.amount': 1 });
propertySchema.index({ 'features.bedrooms': 1 });
propertySchema.index({ 'features.bathrooms': 1 });

// Virtual for formatted address
propertySchema.virtual('formattedAddress').get(function() {
  return `${this.location.address}, ${this.location.city}, ${this.location.country}`;
});

// Method to check if featured listing is active
propertySchema.methods.isFeaturedActive = function() {
  return this.isFeatured && (!this.featuredExpires || this.featuredExpires > new Date());
};

// Static method to get properties by location
propertySchema.statics.findByLocation = function(city, region) {
  return this.find({
    'location.city': new RegExp(city, 'i'),
    'location.region': region,
    status: 'active'
  });
};

module.exports = mongoose.model('Property', propertySchema);