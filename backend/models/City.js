const mongoose = require('mongoose');

const citySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'City name is required'],
    unique: true,
    trim: true,
    maxlength: [100, 'City name cannot exceed 100 characters']
  },
  state: {
    type: String,
    required: [true, 'State is required'],
    trim: true,
    maxlength: [100, 'State name cannot exceed 100 characters']
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true,
    maxlength: [100, 'Country name cannot exceed 100 characters'],
    default: 'United States'
  },
  zipCodes: [{
    type: String,
    trim: true,
    match: [/^\d{5}(-\d{4})?$/, 'Please enter a valid ZIP code']
  }],
  coordinates: {
    latitude: {
      type: Number,
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    longitude: {
      type: Number,
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    }
  },
  population: {
    type: Number,
    min: [0, 'Population cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  metadata: {
    timezone: {
      type: String,
      trim: true
    },
    area: {
      type: Number, // in square kilometers
      min: [0, 'Area cannot be negative']
    },
    elevation: {
      type: Number, // in meters
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
citySchema.index({ name: 1 });
citySchema.index({ state: 1 });
citySchema.index({ country: 1 });
citySchema.index({ isActive: 1 });
citySchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 });

// Compound indexes
citySchema.index({ name: 1, state: 1 });
citySchema.index({ state: 1, country: 1 });

// Virtual for full location name
citySchema.virtual('fullName').get(function() {
  return `${this.name}, ${this.state}, ${this.country}`;
});

// Virtual for courts in this city
citySchema.virtual('courts', {
  ref: 'Court',
  localField: '_id',
  foreignField: 'cityId'
});

// Virtual for lawyer count
citySchema.virtual('lawyerCount', {
  ref: 'LawyerProfile',
  localField: '_id',
  foreignField: 'cities',
  count: true,
  match: { isApproved: true }
});

// Method to add ZIP code
citySchema.methods.addZipCode = function(zipCode) {
  if (!this.zipCodes.includes(zipCode)) {
    this.zipCodes.push(zipCode);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove ZIP code
citySchema.methods.removeZipCode = function(zipCode) {
  const index = this.zipCodes.indexOf(zipCode);
  if (index > -1) {
    this.zipCodes.splice(index, 1);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to calculate distance to another city
citySchema.methods.distanceTo = function(otherCity) {
  if (!this.coordinates.latitude || !this.coordinates.longitude ||
      !otherCity.coordinates.latitude || !otherCity.coordinates.longitude) {
    return null;
  }

  const R = 6371; // Earth's radius in kilometers
  const dLat = (otherCity.coordinates.latitude - this.coordinates.latitude) * Math.PI / 180;
  const dLon = (otherCity.coordinates.longitude - this.coordinates.longitude) * Math.PI / 180;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.coordinates.latitude * Math.PI / 180) * 
            Math.cos(otherCity.coordinates.latitude * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

// Static method to find cities by state
citySchema.statics.findByState = function(state, includeInactive = false) {
  const query = { state };
  if (!includeInactive) {
    query.isActive = true;
  }
  return this.find(query).sort({ name: 1 });
};

// Static method to find cities near coordinates
citySchema.statics.findNearby = function(latitude, longitude, maxDistance = 100) {
  return this.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [longitude, latitude]
        },
        distanceField: "distance",
        maxDistance: maxDistance * 1000, // Convert km to meters
        spherical: true,
        query: { isActive: true }
      }
    },
    {
      $project: {
        name: 1,
        state: 1,
        country: 1,
        coordinates: 1,
        distance: { $round: [{ $divide: ["$distance", 1000] }, 2] } // Convert to km
      }
    }
  ]);
};

// Static method to search cities
citySchema.statics.search = function(searchTerm, limit = 20) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    $and: [
      { isActive: true },
      {
        $or: [
          { name: regex },
          { state: regex }
        ]
      }
    ]
  })
  .select('name state country')
  .limit(limit)
  .sort({ name: 1 });
};

// Static method to get popular cities (by lawyer count)
citySchema.statics.getPopular = function(limit = 10) {
  return this.aggregate([
    { $match: { isActive: true } },
    {
      $lookup: {
        from: 'lawyerprofiles',
        localField: '_id',
        foreignField: 'cities',
        as: 'lawyers'
      }
    },
    {
      $addFields: {
        lawyerCount: {
          $size: {
            $filter: {
              input: '$lawyers',
              cond: { $eq: ['$$this.isApproved', true] }
            }
          }
        }
      }
    },
    {
      $match: {
        lawyerCount: { $gt: 0 }
      }
    },
    {
      $project: {
        name: 1,
        state: 1,
        country: 1,
        lawyerCount: 1
      }
    },
    { $sort: { lawyerCount: -1 } },
    { $limit: limit }
  ]);
};

// Pre-save middleware to format names
citySchema.pre('save', function(next) {
  // Capitalize first letter of each word
  this.name = this.name.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
  
  this.state = this.state.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
  
  this.country = this.country.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
  
  next();
});

// Pre-remove middleware to check dependencies
citySchema.pre('remove', async function(next) {
  try {
    const Court = mongoose.model('Court');
    const LawyerProfile = mongoose.model('LawyerProfile');
    
    // Check if any courts exist in this city
    const courtCount = await Court.countDocuments({ cityId: this._id });
    if (courtCount > 0) {
      return next(new Error('Cannot delete city with existing courts'));
    }
    
    // Check if any lawyers are associated with this city
    const lawyerCount = await LawyerProfile.countDocuments({ cities: this._id });
    if (lawyerCount > 0) {
      return next(new Error('Cannot delete city with associated lawyers'));
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('City', citySchema);

