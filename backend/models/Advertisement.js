const mongoose = require('mongoose');

const advertisementSchema = new mongoose.Schema({
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LawyerProfile',
    required: [true, 'Lawyer ID is required']
  },
  title: {
    type: String,
    required: [true, 'Advertisement title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Advertisement description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  image: {
    filename: {
      type: String,
      required: [true, 'Image filename is required']
    },
    originalName: {
      type: String,
      required: [true, 'Original image name is required']
    },
    path: {
      type: String,
      required: [true, 'Image path is required']
    },
    size: {
      type: Number,
      required: [true, 'Image size is required']
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  package: {
    type: String,
    enum: ['basic', 'premium', 'enterprise'],
    required: [true, 'Advertisement package is required']
  },
  duration: {
    type: Number, // in days
    required: [true, 'Advertisement duration is required'],
    min: [1, 'Duration must be at least 1 day'],
    max: [365, 'Duration cannot exceed 365 days']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'active', 'expired', 'rejected', 'cancelled'],
    default: 'pending'
  },
  paymentId: {
    type: String,
    required: [true, 'Payment ID is required'],
    unique: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  amount: {
    value: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Amount cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']
    }
  },
  targetAudience: {
    cities: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'City'
    }],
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
      ]
    }],
    ageGroups: [{
      type: String,
      enum: ['18-25', '26-35', '36-45', '46-55', '56+']
    }]
  },
  metrics: {
    impressions: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    },
    ctr: {
      type: Number, // Click-through rate
      default: 0
    },
    conversionRate: {
      type: Number,
      default: 0
    }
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
    trim: true,
    maxlength: [500, 'Rejection reason cannot exceed 500 characters']
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringSettings: {
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      required: function() { return this.isRecurring; }
    },
    nextBillingDate: {
      type: Date,
      required: function() { return this.isRecurring; }
    },
    maxRecurrences: {
      type: Number,
      min: 1,
      max: 12
    },
    currentRecurrence: {
      type: Number,
      default: 1
    }
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 1
  },
  displaySettings: {
    showOnHomepage: {
      type: Boolean,
      default: true
    },
    showInSearchResults: {
      type: Boolean,
      default: true
    },
    showAsPopup: {
      type: Boolean,
      default: false
    },
    maxDailyImpressions: {
      type: Number,
      min: 1,
      default: 1000
    }
  },
  budget: {
    daily: {
      type: Number,
      min: 0
    },
    total: {
      type: Number,
      min: 0
    },
    spent: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  schedule: {
    timezone: {
      type: String,
      default: 'UTC'
    },
    activeDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      default: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
    }],
    activeHours: {
      start: {
        type: String,
        default: '00:00',
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format']
      },
      end: {
        type: String,
        default: '23:59',
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format']
      }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
advertisementSchema.index({ lawyerId: 1 });
advertisementSchema.index({ status: 1 });
advertisementSchema.index({ startDate: 1, endDate: 1 });
advertisementSchema.index({ paymentId: 1 });
advertisementSchema.index({ paymentStatus: 1 });
advertisementSchema.index({ priority: -1 });

// Compound indexes
advertisementSchema.index({ status: 1, startDate: 1, endDate: 1 });
advertisementSchema.index({ lawyerId: 1, status: 1 });
advertisementSchema.index({ 'targetAudience.cities': 1, status: 1 });

// Virtual for lawyer profile
advertisementSchema.virtual('lawyer', {
  ref: 'LawyerProfile',
  localField: 'lawyerId',
  foreignField: '_id',
  justOne: true
});

// Virtual for remaining days
advertisementSchema.virtual('remainingDays').get(function() {
  if (this.status === 'active' && this.endDate) {
    const now = new Date();
    const diff = this.endDate - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  }
  return 0;
});

// Virtual for ad performance
advertisementSchema.virtual('performance').get(function() {
  const impressions = this.metrics.impressions || 0;
  const clicks = this.metrics.clicks || 0;
  const conversions = this.metrics.conversions || 0;
  
  return {
    ctr: impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : 0,
    conversionRate: clicks > 0 ? ((conversions / clicks) * 100).toFixed(2) : 0,
    roi: this.amount.value > 0 ? (((conversions * 100) - this.amount.value) / this.amount.value * 100).toFixed(2) : 0
  };
});

// Virtual for budget status
advertisementSchema.virtual('budgetStatus').get(function() {
  if (this.budget.total) {
    const spentPercentage = (this.budget.spent / this.budget.total) * 100;
    return {
      spent: this.budget.spent,
      total: this.budget.total,
      remaining: this.budget.total - this.budget.spent,
      percentage: spentPercentage.toFixed(2),
      status: spentPercentage >= 100 ? 'exhausted' : spentPercentage >= 80 ? 'warning' : 'healthy'
    };
  }
  return null;
});

// Method to approve advertisement
advertisementSchema.methods.approve = function(approvedBy) {
  this.status = 'approved';
  this.approvedBy = approvedBy;
  this.approvedAt = new Date();
  this.rejectionReason = undefined;
  
  // Auto-activate if start date is today or past
  if (this.startDate <= new Date()) {
    this.status = 'active';
  }
  
  return this.save();
};

// Method to reject advertisement
advertisementSchema.methods.reject = function(reason) {
  this.status = 'rejected';
  this.rejectionReason = reason;
  return this.save();
};

// Method to activate advertisement
advertisementSchema.methods.activate = function() {
  if (this.status === 'approved' && this.paymentStatus === 'completed') {
    this.status = 'active';
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to expire advertisement
advertisementSchema.methods.expire = function() {
  this.status = 'expired';
  return this.save();
};

// Method to cancel advertisement
advertisementSchema.methods.cancel = function() {
  this.status = 'cancelled';
  return this.save();
};

// Method to record impression
advertisementSchema.methods.recordImpression = function() {
  this.metrics.impressions += 1;
  return this.save();
};

// Method to record click
advertisementSchema.methods.recordClick = function() {
  this.metrics.clicks += 1;
  this.metrics.ctr = this.metrics.impressions > 0 ? 
    (this.metrics.clicks / this.metrics.impressions) * 100 : 0;
  return this.save();
};

// Method to record conversion
advertisementSchema.methods.recordConversion = function() {
  this.metrics.conversions += 1;
  this.metrics.conversionRate = this.metrics.clicks > 0 ? 
    (this.metrics.conversions / this.metrics.clicks) * 100 : 0;
  return this.save();
};

// Method to check if ad should be displayed
advertisementSchema.methods.shouldDisplay = function() {
  const now = new Date();
  const currentDay = now.toLocaleLowerCase().toLocaleDateString('en', { weekday: 'long' });
  const currentTime = now.toTimeString().substr(0, 5);
  
  // Check status
  if (this.status !== 'active') return false;
  
  // Check date range
  if (now < this.startDate || now > this.endDate) return false;
  
  // Check daily budget
  if (this.budget.daily && this.budget.spent >= this.budget.daily) return false;
  
  // Check total budget
  if (this.budget.total && this.budget.spent >= this.budget.total) return false;
  
  // Check schedule
  if (this.schedule.activeDays && !this.schedule.activeDays.includes(currentDay)) return false;
  
  if (currentTime < this.schedule.activeHours.start || currentTime > this.schedule.activeHours.end) {
    return false;
  }
  
  // Check daily impression limit
  if (this.displaySettings.maxDailyImpressions && 
      this.metrics.impressions >= this.displaySettings.maxDailyImpressions) {
    return false;
  }
  
  return true;
};

// Static method to find active ads
advertisementSchema.statics.findActive = function(filters = {}) {
  const now = new Date();
  const query = {
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
    paymentStatus: 'completed'
  };
  
  if (filters.cities && filters.cities.length > 0) {
    query['targetAudience.cities'] = { $in: filters.cities };
  }
  
  if (filters.serviceTypes && filters.serviceTypes.length > 0) {
    query['targetAudience.serviceTypes'] = { $in: filters.serviceTypes };
  }
  
  if (filters.showOnHomepage !== undefined) {
    query['displaySettings.showOnHomepage'] = filters.showOnHomepage;
  }
  
  if (filters.showInSearchResults !== undefined) {
    query['displaySettings.showInSearchResults'] = filters.showInSearchResults;
  }
  
  if (filters.showAsPopup !== undefined) {
    query['displaySettings.showAsPopup'] = filters.showAsPopup;
  }
  
  return this.find(query)
    .populate('lawyer', 'userId about serviceTypes rating')
    .populate('lawyer.userId', 'name email')
    .sort({ priority: -1, createdAt: -1 });
};

// Static method to find expiring ads
advertisementSchema.statics.findExpiring = function(days = 3) {
  const now = new Date();
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + days);
  
  return this.find({
    status: 'active',
    endDate: { $gte: now, $lte: expiryDate }
  }).populate('lawyer', 'userId')
    .populate('lawyer.userId', 'name email');
};

// Static method to auto-expire ads
advertisementSchema.statics.autoExpire = function() {
  const now = new Date();
  return this.updateMany(
    {
      status: 'active',
      endDate: { $lt: now }
    },
    {
      $set: { status: 'expired' }
    }
  );
};

// Static method to get advertisement analytics
advertisementSchema.statics.getAnalytics = function(lawyerId, dateRange = {}) {
  const matchQuery = { lawyerId };
  
  if (dateRange.start && dateRange.end) {
    matchQuery.createdAt = {
      $gte: new Date(dateRange.start),
      $lte: new Date(dateRange.end)
    };
  }
  
  return this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        totalAds: { $sum: 1 },
        totalSpent: { $sum: '$amount.value' },
        totalImpressions: { $sum: '$metrics.impressions' },
        totalClicks: { $sum: '$metrics.clicks' },
        totalConversions: { $sum: '$metrics.conversions' },
        statusDistribution: {
          $push: '$status'
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalAds: 1,
        totalSpent: 1,
        totalImpressions: 1,
        totalClicks: 1,
        totalConversions: 1,
        averageCTR: {
          $cond: [
            { $gt: ['$totalImpressions', 0] },
            { $multiply: [{ $divide: ['$totalClicks', '$totalImpressions'] }, 100] },
            0
          ]
        },
        averageConversionRate: {
          $cond: [
            { $gt: ['$totalClicks', 0] },
            { $multiply: [{ $divide: ['$totalConversions', '$totalClicks'] }, 100] },
            0
          ]
        },
        statusDistribution: 1
      }
    }
  ]);
};

// Pre-save middleware to calculate end date and validate
advertisementSchema.pre('save', function(next) {
  // Calculate end date if not provided
  if (!this.endDate && this.startDate && this.duration) {
    this.endDate = new Date(this.startDate);
    this.endDate.setDate(this.endDate.getDate() + this.duration);
  }
  
  // Validate date range
  if (this.startDate && this.endDate && this.startDate >= this.endDate) {
    return next(new Error('End date must be after start date'));
  }
  
  // Auto-expire if past end date
  if (this.status === 'active' && this.endDate && new Date() > this.endDate) {
    this.status = 'expired';
  }
  
  next();
});

module.exports = mongoose.model('Advertisement', advertisementSchema);

