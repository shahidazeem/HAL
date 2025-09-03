const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: [true, 'Case ID is required'],
    unique: true // One review per case
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Lawyer ID is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    minlength: [10, 'Comment must be at least 10 characters'],
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  aspects: {
    communication: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    expertise: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    responsiveness: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    professionalism: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    valueForMoney: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    }
  },
  wouldRecommend: {
    type: Boolean,
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: true // Since reviews are tied to completed cases
  },
  helpful: {
    count: {
      type: Number,
      default: 0
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  response: {
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Response cannot exceed 500 characters']
    },
    respondedAt: {
      type: Date
    }
  },
  flags: {
    count: {
      type: Number,
      default: 0
    },
    reasons: [{
      reason: {
        type: String,
        enum: ['inappropriate', 'spam', 'false', 'offensive', 'other']
      },
      reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reportedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  status: {
    type: String,
    enum: ['active', 'hidden', 'removed'],
    default: 'active'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
reviewSchema.index({ lawyerId: 1 });
reviewSchema.index({ clientId: 1 });
reviewSchema.index({ caseId: 1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ status: 1 });

// Compound indexes
reviewSchema.index({ lawyerId: 1, status: 1 });
reviewSchema.index({ lawyerId: 1, rating: -1 });

// Virtual for client details
reviewSchema.virtual('client', {
  ref: 'User',
  localField: 'clientId',
  foreignField: '_id',
  justOne: true
});

// Virtual for lawyer details
reviewSchema.virtual('lawyer', {
  ref: 'User',
  localField: 'lawyerId',
  foreignField: '_id',
  justOne: true
});

// Virtual for case details
reviewSchema.virtual('case', {
  ref: 'Case',
  localField: 'caseId',
  foreignField: '_id',
  justOne: true
});

// Virtual for overall aspect rating
reviewSchema.virtual('aspectsAverage').get(function() {
  if (this.aspects) {
    const total = this.aspects.communication + 
                  this.aspects.expertise + 
                  this.aspects.responsiveness + 
                  this.aspects.professionalism + 
                  this.aspects.valueForMoney;
    return Math.round((total / 5) * 10) / 10;
  }
  return 0;
});

// Virtual for time since review
reviewSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (years > 0) return `${years} year${years > 1 ? 's' : ''} ago`;
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  return 'Recently';
});

// Method to mark as helpful
reviewSchema.methods.markHelpful = function(userId) {
  if (!this.helpful.users.includes(userId)) {
    this.helpful.users.push(userId);
    this.helpful.count += 1;
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove helpful mark
reviewSchema.methods.removeHelpful = function(userId) {
  const index = this.helpful.users.indexOf(userId);
  if (index > -1) {
    this.helpful.users.splice(index, 1);
    this.helpful.count = Math.max(0, this.helpful.count - 1);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to add lawyer response
reviewSchema.methods.addResponse = function(message) {
  this.response.message = message;
  this.response.respondedAt = new Date();
  return this.save();
};

// Method to flag review
reviewSchema.methods.flagReview = function(reason, reportedBy) {
  const existingFlag = this.flags.reasons.find(flag => 
    flag.reportedBy.toString() === reportedBy.toString()
  );
  
  if (!existingFlag) {
    this.flags.reasons.push({ reason, reportedBy });
    this.flags.count += 1;
    
    // Auto-hide if flagged by multiple users
    if (this.flags.count >= 5) {
      this.status = 'hidden';
    }
    
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to hide review
reviewSchema.methods.hide = function() {
  this.status = 'hidden';
  return this.save();
};

// Method to remove review
reviewSchema.methods.remove = function() {
  this.status = 'removed';
  return this.save();
};

// Static method to get reviews for lawyer
reviewSchema.statics.findForLawyer = function(lawyerId, options = {}) {
  const query = { 
    lawyerId,
    status: options.includeHidden ? { $in: ['active', 'hidden'] } : 'active'
  };
  
  if (options.publicOnly) {
    query.isPublic = true;
  }
  
  const findQuery = this.find(query);
  
  if (options.limit) {
    findQuery.limit(options.limit);
  }
  
  if (options.sort) {
    findQuery.sort(options.sort);
  } else {
    findQuery.sort({ createdAt: -1 });
  }
  
  return findQuery
    .populate('client', 'name')
    .populate('case', 'title caseType');
};

// Static method to get lawyer rating statistics
reviewSchema.statics.getLawyerStats = function(lawyerId) {
  return this.aggregate([
    {
      $match: {
        lawyerId: mongoose.Types.ObjectId(lawyerId),
        status: 'active'
      }
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        },
        averageCommunication: { $avg: '$aspects.communication' },
        averageExpertise: { $avg: '$aspects.expertise' },
        averageResponsiveness: { $avg: '$aspects.responsiveness' },
        averageProfessionalism: { $avg: '$aspects.professionalism' },
        averageValueForMoney: { $avg: '$aspects.valueForMoney' },
        recommendationRate: {
          $avg: {
            $cond: [{ $eq: ['$wouldRecommend', true] }, 1, 0]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        averageRating: { $round: ['$averageRating', 1] },
        totalReviews: 1,
        ratingDistribution: 1,
        averageCommunication: { $round: ['$averageCommunication', 1] },
        averageExpertise: { $round: ['$averageExpertise', 1] },
        averageResponsiveness: { $round: ['$averageResponsiveness', 1] },
        averageProfessionalism: { $round: ['$averageProfessionalism', 1] },
        averageValueForMoney: { $round: ['$averageValueForMoney', 1] },
        recommendationRate: { $multiply: ['$recommendationRate', 100] }
      }
    }
  ]);
};

// Static method to get rating distribution
reviewSchema.statics.getRatingDistribution = function(lawyerId) {
  return this.aggregate([
    {
      $match: {
        lawyerId: mongoose.Types.ObjectId(lawyerId),
        status: 'active'
      }
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: -1 }
    }
  ]);
};

// Pre-save middleware to validate case completion
reviewSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      const Case = mongoose.model('Case');
      const caseDoc = await Case.findById(this.caseId);
      
      if (!caseDoc) {
        return next(new Error('Case not found'));
      }
      
      if (caseDoc.status !== 'completed') {
        return next(new Error('Can only review completed cases'));
      }
      
      if (caseDoc.clientId.toString() !== this.clientId.toString()) {
        return next(new Error('Only the case client can write a review'));
      }
      
      if (caseDoc.lawyerId.toString() !== this.lawyerId.toString()) {
        return next(new Error('Lawyer ID mismatch'));
      }
      
      // Mark case as reviewed
      caseDoc.ratingGiven = true;
      await caseDoc.save();
      
    } catch (error) {
      return next(error);
    }
  }
  
  next();
});

// Post-save middleware to update lawyer profile rating
reviewSchema.post('save', async function() {
  try {
    const LawyerProfile = mongoose.model('LawyerProfile');
    await LawyerProfile.findOneAndUpdate(
      { userId: this.lawyerId },
      {},
      { new: true }
    ).then(profile => {
      if (profile) {
        profile.updateRating(this.rating);
      }
    });
  } catch (error) {
    console.error('Error updating lawyer profile rating:', error);
  }
});

module.exports = mongoose.model('Review', reviewSchema);

