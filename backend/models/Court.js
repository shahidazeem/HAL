const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Court name is required'],
    unique: true,
    trim: true,
    maxlength: [200, 'Court name cannot exceed 200 characters']
  },
  shortName: {
    type: String,
    trim: true,
    maxlength: [50, 'Short name cannot exceed 50 characters']
  },
  type: {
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
      'Tribunal',
      'Appellate Court',
      'Civil Court',
      'Criminal Court',
      'Tax Court',
      'Immigration Court',
      'Bankruptcy Court'
    ],
    required: [true, 'Court type is required']
  },
  cityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'City',
    required: [true, 'City is required']
  },
  address: {
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
      maxlength: [200, 'Street address cannot exceed 200 characters']
    },
    zipCode: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'Please enter a valid ZIP code']
    }
  },
  contact: {
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    website: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
    }
  },
  workingHours: {
    weekdays: {
      start: {
        type: String,
        default: '09:00',
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format']
      },
      end: {
        type: String,
        default: '17:00',
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format']
      }
    },
    saturday: {
      isOpen: {
        type: Boolean,
        default: false
      },
      start: {
        type: String,
        default: '09:00'
      },
      end: {
        type: String,
        default: '13:00'
      }
    },
    sunday: {
      isOpen: {
        type: Boolean,
        default: false
      }
    }
  },
  jurisdiction: [{
    type: String,
    enum: [
      'Civil',
      'Criminal',
      'Family',
      'Commercial',
      'Labor',
      'Tax',
      'Constitutional',
      'Administrative',
      'Environmental',
      'Immigration',
      'Bankruptcy',
      'Intellectual Property',
      'Consumer Protection',
      'Human Rights'
    ]
  }],
  level: {
    type: String,
    enum: ['Federal', 'State', 'Local', 'Appellate', 'Trial'],
    required: [true, 'Court level is required']
  },
  establishedYear: {
    type: Number,
    min: [1800, 'Established year cannot be before 1800'],
    max: [new Date().getFullYear(), 'Established year cannot be in the future']
  },
  judges: [{
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Judge name cannot exceed 100 characters']
    },
    title: {
      type: String,
      enum: ['Chief Judge', 'Associate Judge', 'Magistrate', 'Justice', 'Honorable'],
      default: 'Honorable'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    appointedDate: {
      type: Date
    }
  }],
  courtrooms: [{
    number: {
      type: String,
      required: true,
      trim: true
    },
    capacity: {
      type: Number,
      min: [1, 'Capacity must be at least 1']
    },
    facilities: [{
      type: String,
      enum: [
        'Audio/Video Recording',
        'Video Conferencing',
        'Assistive Listening',
        'Wheelchair Accessible',
        'Interpreter Services',
        'Public Gallery',
        'Jury Box',
        'Witness Stand'
      ]
    }],
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  metadata: {
    casePrefix: {
      type: String,
      trim: true,
      maxlength: [10, 'Case prefix cannot exceed 10 characters']
    },
    averageHearingDuration: {
      type: Number, // in minutes
      min: [15, 'Average hearing duration must be at least 15 minutes'],
      default: 60
    },
    monthlyCapacity: {
      type: Number,
      min: [1, 'Monthly capacity must be at least 1']
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
courtSchema.index({ cityId: 1 });
courtSchema.index({ type: 1 });
courtSchema.index({ level: 1 });
courtSchema.index({ isActive: 1 });
courtSchema.index({ jurisdiction: 1 });

// Compound indexes
courtSchema.index({ cityId: 1, type: 1 });
courtSchema.index({ cityId: 1, isActive: 1 });

// Virtual for city details
courtSchema.virtual('city', {
  ref: 'City',
  localField: 'cityId',
  foreignField: '_id',
  justOne: true
});

// Virtual for full address
courtSchema.virtual('fullAddress').get(function() {
  if (this.address && this.city && this.address.street && this.city.name && this.city.state && this.address.zipCode) {
    return `${this.address.street}, ${this.city.name}, ${this.city.state} ${this.address.zipCode}`;
  }
  return '';
});

// Virtual for active judges count
courtSchema.virtual('activeJudgesCount').get(function() {
  return this.judges ? this.judges.filter(judge => judge.isActive).length : 0;
});

// Virtual for active courtrooms count
courtSchema.virtual('activeCourtroomsCount').get(function() {
  return this.courtrooms ? this.courtrooms.filter(room => room.isActive).length : 0;
});

// Virtual for hearings
courtSchema.virtual('hearings', {
  ref: 'Hearing',
  localField: '_id',
  foreignField: 'court'
});

// Method to add judge
courtSchema.methods.addJudge = function(judgeData) {
  if (!this.judges) {
    this.judges = [];
  }
  this.judges.push(judgeData);
  return this.save();
};

// Method to remove judge
courtSchema.methods.removeJudge = function(judgeId) {
  if (this.judges) {
    this.judges.id(judgeId).remove();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to deactivate judge
courtSchema.methods.deactivateJudge = function(judgeId) {
  if (this.judges) {
    const judge = this.judges.id(judgeId);
    if (judge) {
      judge.isActive = false;
      return this.save();
    }
  }
  return Promise.resolve(this);
};

// Method to add courtroom
courtSchema.methods.addCourtroom = function(courtroomData) {
  if (!this.courtrooms) {
    this.courtrooms = [];
  }
  this.courtrooms.push(courtroomData);
  return this.save();
};

// Method to remove courtroom
courtSchema.methods.removeCourtroom = function(courtroomId) {
  if (this.courtrooms) {
    this.courtrooms.id(courtroomId).remove();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to check if court is open on a given date
courtSchema.methods.isOpenOn = function(date) {
  if (!this.workingHours) {
    return false;
  }
  
  const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
  
  if (dayOfWeek === 0) { // Sunday
    return this.workingHours.sunday && this.workingHours.sunday.isOpen;
  } else if (dayOfWeek === 6) { // Saturday
    return this.workingHours.saturday && this.workingHours.saturday.isOpen;
  } else { // Weekdays
    return true; // Assuming weekdays are always open
  }
};

// Method to get working hours for a specific day
courtSchema.methods.getWorkingHours = function(date) {
  if (!this.workingHours) {
    return null;
  }
  
  const dayOfWeek = date.getDay();
  
  if (dayOfWeek === 0 && this.workingHours.sunday && this.workingHours.sunday.isOpen) {
    return this.workingHours.sunday;
  } else if (dayOfWeek === 6 && this.workingHours.saturday && this.workingHours.saturday.isOpen) {
    return this.workingHours.saturday;
  } else if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    return this.workingHours.weekdays;
  }
  
  return null; // Court is closed
};

// Static method to find courts by city
courtSchema.statics.findByCity = function(cityId, includeInactive = false) {
  const query = { cityId };
  if (!includeInactive) {
    query.isActive = true;
  }
  return this.find(query)
    .populate('cityId', 'name state')
    .sort({ name: 1 });
};

// Static method to find courts by type
courtSchema.statics.findByType = function(type, cityId = null) {
  const query = { type, isActive: true };
  if (cityId) {
    query.cityId = cityId;
  }
  return this.find(query)
    .populate('cityId', 'name state')
    .sort({ name: 1 });
};

// Static method to find courts by jurisdiction
courtSchema.statics.findByJurisdiction = function(jurisdiction, cityId = null) {
  const query = { jurisdiction: jurisdiction, isActive: true };
  if (cityId) {
    query.cityId = cityId;
  }
  return this.find(query)
    .populate('cityId', 'name state')
    .sort({ name: 1 });
};

// Static method to search courts
courtSchema.statics.search = function(searchTerm, cityId = null, limit = 20) {
  const regex = new RegExp(searchTerm, 'i');
  const query = {
    isActive: true,
    $or: [
      { name: regex },
      { shortName: regex },
      { type: regex }
    ]
  };
  
  if (cityId) {
    query.cityId = cityId;
  }
  
  return this.find(query)
    .populate('cityId', 'name state')
    .select('name shortName type level')
    .limit(limit)
    .sort({ name: 1 });
};

// Static method to get court statistics
courtSchema.statics.getStatistics = function() {
  return this.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        totalCourts: { $sum: 1 },
        courtsByType: {
          $push: '$type'
        },
        courtsByLevel: {
          $push: '$level'
        },
        totalJudges: { $sum: { $size: '$judges' } },
        totalCourtrooms: { $sum: { $size: '$courtrooms' } }
      }
    },
    {
      $project: {
        _id: 0,
        totalCourts: 1,
        totalJudges: 1,
        totalCourtrooms: 1,
        typeDistribution: {
          $reduce: {
            input: '$courtsByType',
            initialValue: {},
            in: {
              $mergeObjects: [
                '$$value',
                {
                  $arrayToObject: [
                    [{ k: '$$this', v: { $add: [{ $ifNull: [{ $getField: { field: '$$this', input: '$$value' } }, 0] }, 1] } }]
                  ]
                }
              ]
            }
          }
        },
        levelDistribution: {
          $reduce: {
            input: '$courtsByLevel',
            initialValue: {},
            in: {
              $mergeObjects: [
                '$$value',
                {
                  $arrayToObject: [
                    [{ k: '$$this', v: { $add: [{ $ifNull: [{ $getField: { field: '$$this', input: '$$value' } }, 0] }, 1] } }]
                  ]
                }
              ]
            }
          }
        }
      }
    }
  ]);
};

// Pre-save middleware to format names and generate case prefix
courtSchema.pre('save', function(next) {
  // Capitalize court name
  this.name = this.name.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
  
  // Generate case prefix if not provided
  if (!this.metadata.casePrefix) {
    const typeMap = {
      'Supreme Court': 'SC',
      'High Court': 'HC',
      'District Court': 'DC',
      'Session Court': 'SS',
      'Magistrate Court': 'MC',
      'Family Court': 'FC',
      'Commercial Court': 'CC',
      'Labor Court': 'LC',
      'Tribunal': 'TB'
    };
    
    this.metadata.casePrefix = typeMap[this.type] || 'CT';
  }
  
  next();
});

// Pre-remove middleware to check dependencies
courtSchema.pre('remove', async function(next) {
  try {
    const Hearing = mongoose.model('Hearing');
    const Case = mongoose.model('Case');
    
    // Check if any hearings are scheduled in this court
    const hearingCount = await Hearing.countDocuments({ court: this._id });
    if (hearingCount > 0) {
      return next(new Error('Cannot delete court with scheduled hearings'));
    }
    
    // Check if any cases are associated with this court
    const caseCount = await Case.countDocuments({ court: this._id });
    if (caseCount > 0) {
      return next(new Error('Cannot delete court with associated cases'));
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('Court', courtSchema);

