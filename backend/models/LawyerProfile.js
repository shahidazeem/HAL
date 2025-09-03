const mongoose = require('mongoose');

const lawyerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  about: {
    type: String,
    maxlength: [1000, 'About section cannot exceed 1000 characters'],
    trim: true
  },
  serviceTypes: [{
    type: String,
    enum: [
      'Criminal Law',
      'Civil Law', 
      'Family Law',
      'Corporate Law',
      'Property Law',
      'Tax Law',
      'Labor Law',
      'Immigration Law',
      'Intellectual Property',
      'Environmental Law',
      'Constitutional Law',
      'Banking Law',
      'Insurance Law',
      'Consumer Protection',
      'Human Rights'
    ],
    required: true
  }],
  courtTypes: [{
    type: String,
    enum: [
      'Supreme Court',
      'High Court',
      'District Court',
      'Session Court',
      'Magistrate Court',
      'Family Court',
      'Commercial Court',
      'Labor Court',
      'Tribunal'
    ],
    required: true
  }],
  cities: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'City',
    required: true
  }],
  experienceYears: {
    type: Number,
    required: [true, 'Experience years is required'],
    min: [0, 'Experience cannot be negative'],
    max: [50, 'Experience cannot exceed 50 years']
  },
  fees: {
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [0, 'Fee cannot be negative']
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required'],
      min: [0, 'Rate cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']
    }
  },
  documents: [{
    type: {
      type: String,
      enum: ['license', 'certificate', 'degree', 'other'],
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    path: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  profileImage: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  totalCases: {
    type: Number,
    default: 0,
    min: 0
  },
  completedCases: {
    type: Number,
    default: 0,
    min: 0
  },
  failedCases: {
    type: Number,
    default: 0,
    min: 0
  },
  successRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    workingHours: {
      start: {
        type: String,
        default: '09:00'
      },
      end: {
        type: String,
        default: '17:00'
      }
    },
    workingDays: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }]
  },
  languages: [{
    type: String,
    trim: true
  }],
  education: [{
    degree: {
      type: String,
      required: true,
      trim: true
    },
    institution: {
      type: String,
      required: true,
      trim: true
    },
    year: {
      type: Number,
      required: true,
      min: 1950,
      max: new Date().getFullYear()
    }
  }],
  barCouncilNumber: {
    type: String,
    required: [true, 'Bar Council Number is required'],
    unique: true,
    trim: true
  },
  licenseExpiry: {
    type: Date,
    required: [true, 'License expiry date is required']
  },
  isSubscribedToAds: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
lawyerProfileSchema.index({ userId: 1 });
lawyerProfileSchema.index({ isApproved: 1 });
lawyerProfileSchema.index({ cities: 1 });
lawyerProfileSchema.index({ serviceTypes: 1 });
lawyerProfileSchema.index({ courtTypes: 1 });
lawyerProfileSchema.index({ 'rating.average': -1 });
lawyerProfileSchema.index({ experienceYears: -1 });
lawyerProfileSchema.index({ successRate: -1 });

// Virtual for user details
lawyerProfileSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

// Virtual for active advertisements
lawyerProfileSchema.virtual('activeAds', {
  ref: 'Advertisement',
  localField: '_id',
  foreignField: 'lawyerId',
  match: { 
    status: 'active',
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() }
  }
});

// Method to calculate success rate
lawyerProfileSchema.methods.calculateSuccessRate = function() {
  if (this.totalCases === 0) {
    this.successRate = 0;
  } else {
    this.successRate = Math.round((this.completedCases / this.totalCases) * 100);
  }
  return this.successRate;
};

// Method to update rating
lawyerProfileSchema.methods.updateRating = function(newRating) {
  const totalRating = (this.rating.average * this.rating.count) + newRating;
  this.rating.count += 1;
  this.rating.average = Math.round((totalRating / this.rating.count) * 10) / 10;
  return this.save();
};

// Pre-save middleware to calculate success rate
lawyerProfileSchema.pre('save', function(next) {
  if (this.isModified('completedCases') || this.isModified('totalCases')) {
    this.calculateSuccessRate();
  }
  next();
});

// Static method to get approved lawyers with filters
lawyerProfileSchema.statics.findApprovedLawyers = function(filters = {}) {
  const query = { isApproved: true };
  
  if (filters.cities && filters.cities.length > 0) {
    query.cities = { $in: filters.cities };
  }
  
  if (filters.serviceTypes && filters.serviceTypes.length > 0) {
    query.serviceTypes = { $in: filters.serviceTypes };
  }
  
  if (filters.courtTypes && filters.courtTypes.length > 0) {
    query.courtTypes = { $in: filters.courtTypes };
  }
  
  if (filters.minExperience) {
    query.experienceYears = { $gte: filters.minExperience };
  }
  
  if (filters.maxFee) {
    query['fees.consultationFee'] = { $lte: filters.maxFee };
  }
  
  return this.find(query)
    .populate('userId', 'name email phone')
    .populate('cities', 'name')
    .populate('activeAds');
};

module.exports = mongoose.model('LawyerProfile', lawyerProfileSchema);

