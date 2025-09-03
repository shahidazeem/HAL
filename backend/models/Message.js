const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: [true, 'Case ID is required']
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender ID is required']
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Receiver ID is required']
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['text', 'file', 'image', 'audio', 'video'],
    default: 'text'
  },
  file: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  isDelivered: {
    type: Boolean,
    default: false
  },
  deliveredAt: {
    type: Date
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  originalContent: {
    type: String
  },
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  reactions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    emoji: {
      type: String,
      required: true,
      maxlength: 10
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date
  },
  deletedFor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
messageSchema.index({ caseId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ receiverId: 1 });
messageSchema.index({ isRead: 1 });
messageSchema.index({ caseId: 1, isDeleted: 1 });

// Virtual for sender details
messageSchema.virtual('sender', {
  ref: 'User',
  localField: 'senderId',
  foreignField: '_id',
  justOne: true
});

// Virtual for receiver details
messageSchema.virtual('receiver', {
  ref: 'User',
  localField: 'receiverId',
  foreignField: '_id',
  justOne: true
});

// Virtual for case details
messageSchema.virtual('case', {
  ref: 'Case',
  localField: 'caseId',
  foreignField: '_id',
  justOne: true
});

// Virtual for replied message
messageSchema.virtual('repliedMessage', {
  ref: 'Message',
  localField: 'replyTo',
  foreignField: '_id',
  justOne: true
});

// Virtual for time since sent
messageSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return 'now';
});

// Virtual for file size formatted
messageSchema.virtual('fileSizeFormatted').get(function() {
  if (!this.file || !this.file.size) return null;
  
  const bytes = this.file.size;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  
  if (bytes === 0) return '0 Bytes';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Method to mark as read
messageSchema.methods.markAsRead = function() {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to mark as delivered
messageSchema.methods.markAsDelivered = function() {
  if (!this.isDelivered) {
    this.isDelivered = true;
    this.deliveredAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to edit message
messageSchema.methods.editContent = function(newContent) {
  if (this.content !== newContent) {
    this.originalContent = this.content;
    this.content = newContent;
    this.isEdited = true;
    this.editedAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to add reaction
messageSchema.methods.addReaction = function(userId, emoji) {
  // Remove existing reaction from this user
  this.reactions = this.reactions.filter(reaction => 
    reaction.userId.toString() !== userId.toString()
  );
  
  // Add new reaction
  this.reactions.push({ userId, emoji });
  return this.save();
};

// Method to remove reaction
messageSchema.methods.removeReaction = function(userId) {
  this.reactions = this.reactions.filter(reaction => 
    reaction.userId.toString() !== userId.toString()
  );
  return this.save();
};

// Method to delete for specific user
messageSchema.methods.deleteFor = function(userId) {
  if (!this.deletedFor.includes(userId)) {
    this.deletedFor.push(userId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to delete for everyone
messageSchema.methods.deleteForEveryone = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.content = 'This message was deleted';
  return this.save();
};

// Static method to get chat messages
messageSchema.statics.getChatMessages = function(caseId, userId, options = {}) {
  const query = {
    caseId,
    $and: [
      { isDeleted: false },
      { deletedFor: { $ne: userId } }
    ]
  };
  
  const findQuery = this.find(query);
  
  if (options.limit) {
    findQuery.limit(options.limit);
  }
  
  if (options.skip) {
    findQuery.skip(options.skip);
  }
  
  return findQuery
    .populate('sender', 'name role')
    .populate('receiver', 'name role')
    .populate('replyTo', 'content sender')
    .sort({ createdAt: options.sortOrder || 1 });
};

// Static method to get unread count
messageSchema.statics.getUnreadCount = function(caseId, userId) {
  return this.countDocuments({
    caseId,
    receiverId: userId,
    isRead: false,
    isDeleted: false,
    deletedFor: { $ne: userId }
  });
};

// Static method to mark all as read
messageSchema.statics.markAllAsRead = function(caseId, userId) {
  return this.updateMany(
    {
      caseId,
      receiverId: userId,
      isRead: false
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );
};

// Static method to get latest message for case
messageSchema.statics.getLatestMessage = function(caseId) {
  return this.findOne({
    caseId,
    isDeleted: false
  })
  .populate('sender', 'name')
  .sort({ createdAt: -1 });
};

// Static method to search messages
messageSchema.statics.searchMessages = function(caseId, searchTerm, userId) {
  const regex = new RegExp(searchTerm, 'i');
  
  return this.find({
    caseId,
    content: regex,
    isDeleted: false,
    deletedFor: { $ne: userId }
  })
  .populate('sender', 'name')
  .sort({ createdAt: -1 })
  .limit(50);
};

// Static method to get message statistics
messageSchema.statics.getMessageStats = function(caseId) {
  return this.aggregate([
    { $match: { caseId: mongoose.Types.ObjectId(caseId), isDeleted: false } },
    {
      $group: {
        _id: null,
        totalMessages: { $sum: 1 },
        textMessages: {
          $sum: { $cond: [{ $eq: ['$type', 'text'] }, 1, 0] }
        },
        fileMessages: {
          $sum: { $cond: [{ $ne: ['$type', 'text'] }, 1, 0] }
        },
        unreadMessages: {
          $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] }
        },
        lastMessageDate: { $max: '$createdAt' },
        firstMessageDate: { $min: '$createdAt' }
      }
    }
  ]);
};

// Static method to cleanup old messages
messageSchema.statics.cleanupOldMessages = function(days = 365) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return this.deleteMany({
    createdAt: { $lt: cutoffDate },
    isDeleted: true
  });
};

// Pre-save middleware to validate file types
messageSchema.pre('save', function(next) {
  if (this.type !== 'text' && !this.file) {
    return next(new Error('File is required for non-text messages'));
  }
  
  if (this.file && this.file.mimeType) {
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain', 'audio/mpeg', 'audio/wav', 'video/mp4', 'video/webm'
    ];
    
    if (!allowedTypes.includes(this.file.mimeType)) {
      return next(new Error('File type not allowed'));
    }
  }
  
  next();
});

// Pre-save middleware to auto-mark as delivered
messageSchema.pre('save', function(next) {
  if (this.isNew && !this.isDelivered) {
    this.isDelivered = true;
    this.deliveredAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Message', messageSchema);

