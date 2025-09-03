const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lawyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  case: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'bank_transfer', 'paypal', 'stripe'],
    required: true
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  description: {
    type: String,
    required: true
  },
  invoiceNumber: {
    type: String,
    unique: true,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  paidAt: {
    type: Date
  },
  refundedAt: {
    type: Date
  },
  refundAmount: {
    type: Number,
    min: 0,
    default: 0
  },
  refundReason: {
    type: String
  },
  paymentDetails: {
    cardLast4: String,
    cardBrand: String,
    billingAddress: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      postalCode: String,
      country: String
    }
  },
  metadata: {
    type: Map,
    of: String
  },
  notes: {
    type: String
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringInterval: {
    type: String,
    enum: ['weekly', 'monthly', 'quarterly', 'yearly']
  },
  nextPaymentDate: {
    type: Date
  },
  totalPayments: {
    type: Number,
    default: 1
  },
  paymentNumber: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true
});

// Indexes for better query performance
paymentSchema.index({ client: 1, status: 1 });
paymentSchema.index({ lawyer: 1, status: 1 });
paymentSchema.index({ case: 1 });
paymentSchema.index({ status: 1, createdAt: 1 });
paymentSchema.index({ dueDate: 1 });
paymentSchema.index({ transactionId: 1 });

// Virtual for formatted amount
paymentSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount);
});

// Virtual for payment age
paymentSchema.virtual('paymentAge').get(function() {
  if (!this.createdAt) return 0;
  const now = new Date();
  const created = new Date(this.createdAt);
  return Math.floor((now - created) / (1000 * 60 * 60 * 24));
});

// Virtual for overdue status
paymentSchema.virtual('isOverdue').get(function() {
  if (this.status === 'completed') return false;
  if (!this.dueDate) return false;
  return new Date() > this.dueDate;
});

// Virtual for overdue days
paymentSchema.virtual('overdueDays').get(function() {
  if (!this.isOverdue) return 0;
  const now = new Date();
  const due = new Date(this.dueDate);
  return Math.floor((now - due) / (1000 * 60 * 60 * 24));
});

// Static method to generate invoice number
paymentSchema.statics.generateInvoiceNumber = async function() {
  const count = await this.countDocuments();
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const sequence = String(count + 1).padStart(6, '0');
  return `INV-${year}${month}-${sequence}`;
};

// Static method to get payment statistics
paymentSchema.statics.getPaymentStats = async function(filters = {}) {
  const matchStage = {};
  
  if (filters.lawyer) matchStage.lawyer = filters.lawyer;
  if (filters.client) matchStage.client = filters.client;
  if (filters.status) matchStage.status = filters.status;
  if (filters.startDate) matchStage.createdAt = { $gte: new Date(filters.startDate) };
  if (filters.endDate) {
    if (matchStage.createdAt) {
      matchStage.createdAt.$lte = new Date(filters.endDate);
    } else {
      matchStage.createdAt = { $lte: new Date(filters.endDate) };
    }
  }

  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
        totalPayments: { $sum: 1 },
        completedAmount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, '$amount', 0]
          }
        },
        completedCount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
          }
        },
        pendingAmount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'pending'] }, '$amount', 0]
          }
        },
        pendingCount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'pending'] }, 1, 0]
          }
        },
        failedAmount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'failed'] }, '$amount', 0]
          }
        },
        failedCount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'failed'] }, 1, 0]
          }
        }
      }
    }
  ]);

  return stats[0] || {
    totalAmount: 0,
    totalPayments: 0,
    completedAmount: 0,
    completedCount: 0,
    pendingAmount: 0,
    pendingCount: 0,
    failedAmount: 0,
    failedCount: 0
  };
};

// Static method to get monthly revenue
paymentSchema.statics.getMonthlyRevenue = async function(year, month, lawyerId = null) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59, 999);

  const matchStage = {
    status: 'completed',
    createdAt: { $gte: startDate, $lte: endDate }
  };

  if (lawyerId) matchStage.lawyer = lawyerId;

  const revenue = await this.aggregate([
    { $match: matchStage },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  return revenue[0]?.total || 0;
};

// Instance method to mark as paid
paymentSchema.methods.markAsPaid = function(transactionId = null) {
  this.status = 'completed';
  this.paidAt = new Date();
  if (transactionId) this.transactionId = transactionId;
  return this.save();
};

// Instance method to mark as failed
paymentSchema.methods.markAsFailed = function(reason = null) {
  this.status = 'failed';
  if (reason) this.notes = reason;
  return this.save();
};

// Instance method to refund
paymentSchema.methods.refund = function(amount, reason = null) {
  if (amount > this.amount) {
    throw new Error('Refund amount cannot exceed payment amount');
  }
  
  this.status = 'refunded';
  this.refundAmount = amount;
  this.refundedAt = new Date();
  if (reason) this.refundReason = reason;
  return this.save();
};

// Pre-save middleware to generate invoice number if not provided
paymentSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    this.invoiceNumber = await this.constructor.generateInvoiceNumber();
  }
  next();
});

// Ensure virtual fields are serialized
paymentSchema.set('toJSON', { virtuals: true });
paymentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Payment', paymentSchema);
