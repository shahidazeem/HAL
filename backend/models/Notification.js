const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: [
      'hearing_reminder',
      'case_update',
      'case_accepted',
      'case_rejected',
      'case_completed',
      'new_case_request',
      'document_uploaded',
      'payment_received',
      'profile_approved',
      'profile_rejected',
      'ad_approved',
      'ad_rejected',
      'ad_expired',
      'system_maintenance',
      'general'
    ],
    required: [true, 'Notification type is required']
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient user ID is required']
  },
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case'
  },
  hearingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hearing'
  },
  advertisementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Advertisement'
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  channels: {
    email: {
      enabled: {
        type: Boolean,
        default: true
      },
      sent: {
        type: Boolean,
        default: false
      },
      sentAt: {
        type: Date
      },
      error: {
        type: String
      }
    },
    sms: {
      enabled: {
        type: Boolean,
        default: false
      },
      sent: {
        type: Boolean,
        default: false
      },
      sentAt: {
        type: Date
      },
      error: {
        type: String
      }
    },
    push: {
      enabled: {
        type: Boolean,
        default: true
      },
      sent: {
        type: Boolean,
        default: false
      },
      sentAt: {
        type: Date
      },
      error: {
        type: String
      }
    }
  },
  scheduledFor: {
    type: Date,
    default: Date.now
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'cancelled'],
    default: 'pending'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  actionUrl: {
    type: String,
    trim: true
  },
  actionText: {
    type: String,
    trim: true,
    maxlength: [50, 'Action text cannot exceed 50 characters']
  },
  expiresAt: {
    type: Date
  },
  retryCount: {
    type: Number,
    default: 0,
    max: 3
  },
  lastRetryAt: {
    type: Date
  },
  template: {
    type: String,
    trim: true
  },
  templateData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
notificationSchema.index({ toUserId: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ status: 1 });
notificationSchema.index({ scheduledFor: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ expiresAt: 1 });

// Compound indexes
notificationSchema.index({ toUserId: 1, isRead: 1 });
notificationSchema.index({ toUserId: 1, type: 1 });
notificationSchema.index({ status: 1, scheduledFor: 1 });

// Virtual for recipient user
notificationSchema.virtual('toUser', {
  ref: 'User',
  localField: 'toUserId',
  foreignField: '_id',
  justOne: true
});

// Virtual for sender user
notificationSchema.virtual('fromUser', {
  ref: 'User',
  localField: 'fromUserId',
  foreignField: '_id',
  justOne: true
});

// Virtual for case details
notificationSchema.virtual('case', {
  ref: 'Case',
  localField: 'caseId',
  foreignField: '_id',
  justOne: true
});

// Virtual for hearing details
notificationSchema.virtual('hearing', {
  ref: 'Hearing',
  localField: 'hearingId',
  foreignField: '_id',
  justOne: true
});

// Virtual for overall delivery status
notificationSchema.virtual('deliveryStatus').get(function() {
  const emailSent = !this.channels.email.enabled || this.channels.email.sent;
  const smsSent = !this.channels.sms.enabled || this.channels.sms.sent;
  const pushSent = !this.channels.push.enabled || this.channels.push.sent;
  
  if (emailSent && smsSent && pushSent) {
    return 'delivered';
  }
  
  const hasErrors = this.channels.email.error || this.channels.sms.error || this.channels.push.error;
  if (hasErrors) {
    return 'failed';
  }
  
  return 'pending';
});

// Virtual for time since created
notificationSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
});

// Method to mark as read
notificationSchema.methods.markAsRead = function() {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to mark email as sent
notificationSchema.methods.markEmailSent = function() {
  this.channels.email.sent = true;
  this.channels.email.sentAt = new Date();
  this.updateStatus();
  return this.save();
};

// Method to mark SMS as sent
notificationSchema.methods.markSmsSent = function() {
  this.channels.sms.sent = true;
  this.channels.sms.sentAt = new Date();
  this.updateStatus();
  return this.save();
};

// Method to mark push notification as sent
notificationSchema.methods.markPushSent = function() {
  this.channels.push.sent = true;
  this.channels.push.sentAt = new Date();
  this.updateStatus();
  return this.save();
};

// Method to mark with error
notificationSchema.methods.markError = function(channel, error) {
  if (this.channels[channel]) {
    this.channels[channel].error = error;
    this.retryCount += 1;
    this.lastRetryAt = new Date();
    
    if (this.retryCount >= 3) {
      this.status = 'failed';
    }
    
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to update overall status
notificationSchema.methods.updateStatus = function() {
  const deliveryStatus = this.deliveryStatus;
  if (deliveryStatus === 'delivered') {
    this.status = 'sent';
  } else if (deliveryStatus === 'failed') {
    this.status = 'failed';
  }
};

// Static method to find notifications for user
notificationSchema.statics.findForUser = function(userId, options = {}) {
  const query = { toUserId: userId };
  
  if (options.unreadOnly) {
    query.isRead = false;
  }
  
  if (options.type) {
    query.type = options.type;
  }
  
  const findQuery = this.find(query);
  
  if (options.limit) {
    findQuery.limit(options.limit);
  }
  
  return findQuery
    .populate('fromUser', 'name')
    .populate('case', 'title')
    .populate('hearing', 'title date')
    .sort({ createdAt: -1 });
};

// Static method to find pending notifications
notificationSchema.statics.findPending = function() {
  return this.find({
    status: 'pending',
    scheduledFor: { $lte: new Date() },
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: { $gte: new Date() } }
    ]
  }).populate('toUser', 'name email phone');
};

// Static method to create hearing reminder
notificationSchema.statics.createHearingReminder = function(hearing, timeBeforeHearing) {
  const reminderTime = new Date(hearing.dateTime - (timeBeforeHearing * 60 * 1000));
  
  return this.create({
    type: 'hearing_reminder',
    toUserId: hearing.case.clientId,
    title: 'Upcoming Hearing Reminder',
    message: `You have a hearing scheduled for ${hearing.title} on ${hearing.date.toDateString()} at ${hearing.time}`,
    caseId: hearing.caseId,
    hearingId: hearing._id,
    scheduledFor: reminderTime,
    priority: 'high',
    channels: {
      email: { enabled: true },
      sms: { enabled: true },
      push: { enabled: true }
    },
    actionUrl: `/cases/${hearing.caseId}`,
    actionText: 'View Case',
    template: 'hearing_reminder',
    templateData: {
      hearingTitle: hearing.title,
      hearingDate: hearing.date,
      hearingTime: hearing.time,
      courtName: hearing.court?.name
    }
  });
};

// Static method to cleanup expired notifications
notificationSchema.statics.cleanupExpired = function() {
  return this.deleteMany({
    expiresAt: { $lt: new Date() }
  });
};

// Pre-save middleware to set expiry for certain notification types
notificationSchema.pre('save', function(next) {
  if (this.isNew && !this.expiresAt) {
    // Set expiry based on notification type
    const expiryDays = {
      'hearing_reminder': 1, // Expire after the hearing
      'case_update': 30,
      'system_maintenance': 7,
      'general': 30
    };
    
    const days = expiryDays[this.type] || 30;
    this.expiresAt = new Date(Date.now() + (days * 24 * 60 * 60 * 1000));
  }
  next();
});

module.exports = mongoose.model('Notification', notificationSchema);

