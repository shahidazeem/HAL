const mongoose = require('mongoose');

const hearingSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: [true, 'Case ID is required']
  },
  date: {
    type: Date,
    required: [true, 'Hearing date is required'],
    validate: {
      validator: function(date) {
        return date > new Date();
      },
      message: 'Hearing date must be in the future'
    }
  },
  time: {
    type: String,
    required: [true, 'Hearing time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  title: {
    type: String,
    required: [true, 'Hearing title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  type: {
    type: String,
    enum: [
      'Initial Hearing',
      'Evidence Submission',
      'Witness Examination',
      'Cross Examination',
      'Arguments',
      'Final Hearing',
      'Judgment',
      'Appeal',
      'Case Management',
      'Mediation',
      'Settlement Conference',
      'Status Conference',
      'Pre-trial Conference',
      'Other'
    ],
    required: [true, 'Hearing type is required']
  },
  court: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Court',
    required: [true, 'Court is required']
  },
  courtroom: {
    type: String,
    trim: true,
    maxlength: [50, 'Courtroom cannot exceed 50 characters']
  },
  judge: {
    type: String,
    trim: true,
    maxlength: [100, 'Judge name cannot exceed 100 characters']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [2000, 'Notes cannot exceed 2000 characters']
  },
  hearingNotes: [{
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: [2000, 'Note content cannot exceed 2000 characters']
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  agenda: [{
    item: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Agenda item cannot exceed 500 characters']
    },
    completed: {
      type: Boolean,
      default: false
    }
  }],
  documents: [{
    type: {
      type: String,
      enum: ['evidence', 'pleading', 'motion', 'order', 'judgment', 'other'],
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
      maxlength: [500, 'Document description cannot exceed 500 characters']
    }
  }],
  attendees: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['client', 'lawyer', 'witness', 'expert', 'other'],
      required: true
    },
    confirmed: {
      type: Boolean,
      default: false
    },
    attended: {
      type: Boolean,
      default: false
    }
  }],
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'postponed', 'cancelled'],
    default: 'scheduled'
  },
  outcome: {
    type: String,
    trim: true,
    maxlength: [1000, 'Outcome cannot exceed 1000 characters']
  },
  nextHearingDate: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reminders: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'both'],
      required: true
    },
    timeBeforeHearing: {
      type: Number, // in minutes
      required: true
    },
    sent: {
      type: Boolean,
      default: false
    },
    sentAt: {
      type: Date
    }
  }],
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      required: function() { return this.isRecurring; }
    },
    interval: {
      type: Number,
      min: 1,
      required: function() { return this.isRecurring; }
    },
    endDate: {
      type: Date,
      required: function() { return this.isRecurring; }
    }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  estimatedDuration: {
    type: Number, // in minutes
    min: 15,
    max: 480, // 8 hours
    default: 60
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
hearingSchema.index({ caseId: 1 });
hearingSchema.index({ date: 1 });
hearingSchema.index({ status: 1 });
hearingSchema.index({ court: 1 });
hearingSchema.index({ createdBy: 1 });

// Compound indexes
hearingSchema.index({ date: 1, status: 1 });
hearingSchema.index({ caseId: 1, date: 1 });

// Virtual for case details
hearingSchema.virtual('case', {
  ref: 'Case',
  localField: 'caseId',
  foreignField: '_id',
  justOne: true
});

// Virtual for full date-time
hearingSchema.virtual('dateTime').get(function() {
  if (this.date && this.time) {
    const [hours, minutes] = this.time.split(':');
    const dateTime = new Date(this.date);
    dateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return dateTime;
  }
  return null;
});

// Virtual for time until hearing
hearingSchema.virtual('timeUntilHearing').get(function() {
  if (this.dateTime) {
    const now = new Date();
    const diff = this.dateTime - now;
    
    if (diff < 0) return 'Past';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days} days`;
    if (hours > 0) return `${hours} hours`;
    return 'Soon';
  }
  return null;
});

// Method to mark as completed
hearingSchema.methods.markCompleted = function(outcome) {
  this.status = 'completed';
  this.outcome = outcome;
  return this.save();
};

// Method to postpone hearing
hearingSchema.methods.postpone = function(newDate, newTime, reason) {
  this.status = 'postponed';
  this.date = newDate;
  this.time = newTime;
  if (reason) {
    this.notes = this.notes ? `${this.notes}\n\nPostponed: ${reason}` : `Postponed: ${reason}`;
  }
  return this.save();
};

// Method to cancel hearing
hearingSchema.methods.cancel = function(reason) {
  this.status = 'cancelled';
  if (reason) {
    this.notes = this.notes ? `${this.notes}\n\nCancelled: ${reason}` : `Cancelled: ${reason}`;
  }
  return this.save();
};

// Method to add attendee
hearingSchema.methods.addAttendee = function(userId, role) {
  const existingAttendee = this.attendees.find(att => att.userId.toString() === userId.toString());
  if (!existingAttendee) {
    this.attendees.push({ userId, role });
    return this.save();
  }
  return Promise.resolve(this);
};

// Static method to find upcoming hearings
hearingSchema.statics.findUpcoming = function(userId, userRole, days = 7) {
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + days);

  let pipeline = [
    {
      $match: {
        date: { $gte: startDate, $lte: endDate },
        status: { $in: ['scheduled', 'in_progress'] }
      }
    }
  ];

  if (userRole !== 'admin') {
    pipeline.unshift({
      $lookup: {
        from: 'cases',
        localField: 'caseId',
        foreignField: '_id',
        as: 'case'
      }
    });

    const userMatch = userRole === 'client' 
      ? { 'case.clientId': mongoose.Types.ObjectId(userId) }
      : { 'case.lawyerId': mongoose.Types.ObjectId(userId) };

    pipeline.push({ $match: userMatch });
  }

  pipeline.push(
    {
      $lookup: {
        from: 'courts',
        localField: 'court',
        foreignField: '_id',
        as: 'court'
      }
    },
    {
      $sort: { date: 1, time: 1 }
    }
  );

  return this.aggregate(pipeline);
};

// Static method to find hearings for a specific date
hearingSchema.statics.findByDate = function(date, userId, userRole) {
  const startDate = new Date(date);
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(date);
  endDate.setHours(23, 59, 59, 999);

  let query = {
    date: { $gte: startDate, $lte: endDate }
  };

  if (userRole === 'lawyer') {
    // Find hearings where user is the lawyer for the case
    return this.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'cases',
          localField: 'caseId',
          foreignField: '_id',
          as: 'case'
        }
      },
      {
        $match: {
          'case.lawyerId': mongoose.Types.ObjectId(userId)
        }
      },
      {
        $lookup: {
          from: 'courts',
          localField: 'court',
          foreignField: '_id',
          as: 'court'
        }
      },
      { $sort: { time: 1 } }
    ]);
  }

  return this.find(query)
    .populate('caseId')
    .populate('court')
    .sort({ time: 1 });
};

// Pre-save middleware to set default reminders
hearingSchema.pre('save', function(next) {
  if (this.isNew && this.reminders.length === 0) {
    // Set default reminders: 3 days, 1 day, and 3 hours before
    this.reminders = [
      { type: 'email', timeBeforeHearing: 4320 }, // 3 days
      { type: 'both', timeBeforeHearing: 1440 },  // 1 day
      { type: 'sms', timeBeforeHearing: 180 }     // 3 hours
    ];
  }
  next();
});

module.exports = mongoose.model('Hearing', hearingSchema);

