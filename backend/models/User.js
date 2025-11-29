const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['tenant', 'landlord', 'agent', 'admin'], 
    required: true 
  },
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    avatar: String,
    bio: String,
    languages: [String],
    dateOfBirth: Date
  },
  verification: {
    isVerified: { type: Boolean, default: false },
    documents: [{
      type: { type: String, enum: ['id', 'license', 'certificate', 'utility_bill'] },
      url: String,
      status: { 
        type: String, 
        enum: ['pending', 'approved', 'rejected'], 
        default: 'pending' 
      },
      uploadedAt: { type: Date, default: Date.now }
    }],
    verifiedAt: Date,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  subscription: {
    plan: { 
      type: String, 
      enum: ['basic', 'premium', 'enterprise'], 
      default: 'basic' 
    },
    expiresAt: Date,
    isActive: { type: Boolean, default: false },
    features: {
      maxProperties: { type: Number, default: 3 },
      maxImages: { type: Number, default: 10 },
      featuredListing: { type: Boolean, default: false }
    }
  },
  settings: {
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    },
    language: { type: String, default: 'en' },
    currency: { type: String, default: 'USD' }
  },
  isSuspended: { type: Boolean, default: false },
  suspensionReason: String,
  lastLogin: Date,
  loginCount: { type: Number, default: 0 }
}, { 
  timestamps: true 
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'verification.isVerified': 1 });
userSchema.index({ isSuspended: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Method to check if user can list properties
userSchema.methods.canListProperties = function() {
  return (this.role === 'landlord' || this.role === 'agent') && 
         this.verification.isVerified && 
         !this.isSuspended;
};

module.exports = mongoose.model('User', userSchema);