const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Case title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Case description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  caseType: {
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
    required: [true, 'Case type is required']
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  court: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Court'
  },
  caseNumber: {
    type: String,
    trim: true,
    sparse: true // Allows multiple null values
  },
  initiatedAt: {
    type: Date,
    default: Date.now
  },
  acceptedAt: {
    type: Date
  },
  closedAt: {
    type: Date
  },
  result: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        return v === null || ['success', 'failed', 'settled', 'dismissed'].includes(v);
      },
      message: 'Result must be null or one of: success, failed, settled, dismissed'
    }
  },
  resultDescription: {
    type: String,
    trim: true,
    maxlength: [1000, 'Result description cannot exceed 1000 characters']
  },
  caseFiles: [{
    type: {
      type: String,
      enum: ['evidence', 'document', 'contract', 'other'],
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
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'File description cannot exceed 500 characters']
    }
  }],
  hearings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hearing'
  }],
  ratingGiven: {
    type: Boolean,
    default: false
  },
  estimatedDuration: {
    type: String,
    enum: ['1-3 months', '3-6 months', '6-12 months', '1-2 years', '2+ years']
  },
  estimatedCost: {
    min: {
      type: Number,
      min: 0
    },
    max: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'pending'
  },
  totalAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  paidAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  nextHearing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hearing'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isUrgent: {
    type: Boolean,
    default: false
  },
  clientNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Client notes cannot exceed 1000 characters']
  },
  lawyerNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Lawyer notes cannot exceed 1000 characters']
  },
  nextHearingDate: {
    type: Date
  },
  nextHearingTime: {
    type: String,
    trim: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
caseSchema.index({ clientId: 1 });
caseSchema.index({ lawyerId: 1 });
caseSchema.index({ status: 1 });
caseSchema.index({ caseType: 1 });
caseSchema.index({ initiatedAt: -1 });
caseSchema.index({ priority: 1 });
caseSchema.index({ isUrgent: 1 });
caseSchema.index({ nextHearingDate: 1 });

// Compound indexes
caseSchema.index({ lawyerId: 1, status: 1 });
caseSchema.index({ clientId: 1, status: 1 });
caseSchema.index({ lawyerId: 1, nextHearingDate: 1 });

// Virtual for client details
caseSchema.virtual('client', {
  ref: 'User',
  localField: 'clientId',
  foreignField: '_id',
  justOne: true
});

// Virtual for lawyer details
caseSchema.virtual('lawyer', {
  ref: 'User',
  localField: 'lawyerId',
  foreignField: '_id',
  justOne: true
});

// Virtual for upcoming hearings
caseSchema.virtual('upcomingHearings', {
  ref: 'Hearing',
  localField: '_id',
  foreignField: 'caseId',
  match: { date: { $gte: new Date() } },
  options: { sort: { date: 1 } }
});

// Virtual for case duration
caseSchema.virtual('duration').get(function() {
  if (this.closedAt && this.acceptedAt) {
    const duration = this.closedAt - this.acceptedAt;
    const days = Math.floor(duration / (1000 * 60 * 60 * 24));
    return `${days} days`;
  }
  if (this.acceptedAt) {
    const duration = Date.now() - this.acceptedAt;
    const days = Math.floor(duration / (1000 * 60 * 60 * 24));
    return `${days} days (ongoing)`;
  }
  return null;
});

// Method to accept case
caseSchema.methods.acceptCase = function(lawyerId) {
  this.lawyerId = lawyerId;
  this.status = 'accepted';
  this.acceptedAt = new Date();
  return this.save();
};

// Method to reject case
caseSchema.methods.rejectCase = function() {
  this.status = 'rejected';
  return this.save();
};

// Method to close case
caseSchema.methods.closeCase = function(result, resultDescription) {
  this.status = 'completed';
  this.result = result;
  this.resultDescription = resultDescription;
  this.closedAt = new Date();
  return this.save();
};

// Method to calculate progress percentage
caseSchema.methods.getProgress = function() {
  switch (this.status) {
    case 'pending':
      return 0;
    case 'accepted':
      return 25;
    case 'in_progress':
      return 50;
    case 'completed':
      return 100;
    case 'cancelled':
    case 'rejected':
      return 0;
    default:
      return 0;
  }
};

// Pre-save middleware
caseSchema.pre('save', function(next) {
  // Auto-update status to in_progress when first hearing is added
  if (this.isModified('hearings') && this.hearings.length > 0 && this.status === 'accepted') {
    this.status = 'in_progress';
  }
  next();
});

// Static method to get cases by status
caseSchema.statics.findByStatus = function(status, userId, userRole) {
  const query = { status };
  
  if (userRole === 'client') {
    query.clientId = userId;
  } else if (userRole === 'lawyer') {
    query.lawyerId = userId;
  }
  
  return this.find(query)
    .populate('clientId', 'name email phone')
    .populate('lawyerId', 'name email phone')
    .populate('court', 'name')
    .populate('hearings')
    .sort({ createdAt: -1 });
};

// Static method to get dashboard stats
caseSchema.statics.getDashboardStats = function(userId, userRole) {
  const matchQuery = userRole === 'client' 
    ? { clientId: mongoose.Types.ObjectId(userId) }
    : { lawyerId: mongoose.Types.ObjectId(userId) };

  return this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

module.exports = mongoose.model('Case', caseSchema);

