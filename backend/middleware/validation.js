const Joi = require('joi');

// Generic validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }
    
    next();
  };
};

// Auth validation schemas
const registrationSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name cannot exceed 100 characters',
    'any.required': 'Name is required'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required().messages({
    'string.pattern.base': 'Please provide a valid phone number',
    'any.required': 'Phone number is required'
  }),
  password: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required().messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password cannot exceed 128 characters',
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    'any.required': 'Password is required'
  }),
  role: Joi.string().valid('client', 'lawyer').required().messages({
    'any.only': 'Role must be either client or lawyer',
    'any.required': 'Role is required'
  })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  })
});

// Lawyer profile validation schema
const lawyerProfileSchema = Joi.object({
  about: Joi.string().min(50).max(2000).required().messages({
    'string.min': 'About section must be at least 50 characters',
    'string.max': 'About section cannot exceed 2000 characters',
    'any.required': 'About section is required'
  }),
  serviceTypes: Joi.array().items(Joi.string()).min(1).max(10).required().messages({
    'array.min': 'At least one service type is required',
    'array.max': 'Maximum 10 service types allowed',
    'any.required': 'Service types are required'
  }),
  courtTypes: Joi.array().items(Joi.string()).min(1).max(10).required().messages({
    'array.min': 'At least one court type is required',
    'array.max': 'Maximum 10 court types allowed',
    'any.required': 'Court types are required'
  }),
  cities: Joi.array().items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/)).min(1).max(10).required().messages({
    'array.min': 'At least one city is required',
    'array.max': 'Maximum 10 cities allowed',
    'any.required': 'Cities are required',
    'string.pattern.base': 'Invalid city ID format'
  }),
  experienceYears: Joi.number().integer().min(0).max(70).required().messages({
    'number.min': 'Experience years cannot be negative',
    'number.max': 'Experience years cannot exceed 70',
    'any.required': 'Experience years is required'
  }),
  barCouncilNumber: Joi.string().min(5).max(50).required().messages({
    'string.min': 'Bar council number must be at least 5 characters',
    'string.max': 'Bar council number cannot exceed 50 characters',
    'any.required': 'Bar council number is required'
  }),
  licenseExpiry: Joi.date().greater('now').required().messages({
    'date.greater': 'License expiry date must be in the future',
    'any.required': 'License expiry date is required'
  }),
  fees: Joi.object({
    consultationFee: Joi.number().min(0).max(10000).required(),
    hourlyRate: Joi.number().min(0).max(10000),
    contingencyFee: Joi.number().min(0).max(100)
  }).required(),
  languages: Joi.array().items(Joi.string()).max(10),
  education: Joi.array().items(Joi.object({
    institution: Joi.string().required(),
    degree: Joi.string().required(),
    year: Joi.number().integer().min(1950).max(new Date().getFullYear()),
    field: Joi.string()
  })).max(10),
  availability: Joi.object({
    isAvailable: Joi.boolean(),
    workingHours: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    }),
    workingDays: Joi.array().items(Joi.string().valid('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'))
  })
});

// Case validation schema
const caseSchema = Joi.object({
  title: Joi.string().min(5).max(200).required().messages({
    'string.min': 'Case title must be at least 5 characters',
    'string.max': 'Case title cannot exceed 200 characters',
    'any.required': 'Case title is required'
  }),
  description: Joi.string().min(20).max(5000).required().messages({
    'string.min': 'Case description must be at least 20 characters',
    'string.max': 'Case description cannot exceed 5000 characters',
    'any.required': 'Case description is required'
  }),
  caseType: Joi.string().valid('Criminal Law', 'Civil Law', 'Family Law', 'Corporate Law', 'Property Law', 'Tax Law', 'Labor Law', 'Immigration Law', 'Intellectual Property', 'Environmental Law', 'Constitutional Law', 'Banking Law', 'Insurance Law', 'Consumer Protection', 'Human Rights').required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
  clientId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).allow(null, ''),
  budget: Joi.object({
    min: Joi.number().min(0),
    max: Joi.number().min(Joi.ref('min')),
    currency: Joi.string().default('USD')
  }),
  preferredCities: Joi.array().items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/)),
  court: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).allow(null, ''),
  estimatedDuration: Joi.string().max(100).allow('', null),
  estimatedCost: Joi.object({
    min: Joi.number().min(0),
    max: Joi.number().min(Joi.ref('min')),
    currency: Joi.string().default('PKR')
  }),
  clientNotes: Joi.string().max(1000).allow('', null),
  tags: Joi.array().items(Joi.string()).allow(null),
  deadlineDate: Joi.date().greater('now')
});

// Hearing validation schema
const hearingSchema = Joi.object({
  title: Joi.string().min(5).max(200).required().messages({
    'string.min': 'Hearing title must be at least 5 characters',
    'string.max': 'Hearing title cannot exceed 200 characters',
    'any.required': 'Hearing title is required'
  }),
  date: Joi.date().greater('now').required().messages({
    'date.greater': 'Hearing date must be in the future',
    'any.required': 'Hearing date is required'
  }),
  time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required().messages({
    'string.pattern.base': 'Please provide a valid time in HH:MM format',
    'any.required': 'Hearing time is required'
  }),
  court: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid court ID format',
    'any.required': 'Court is required'
  }),
  type: Joi.string().valid('initial', 'follow-up', 'final', 'appeal', 'other').default('initial'),
  notes: Joi.string().max(1000),
  isVirtual: Joi.boolean().default(false),
  meetingLink: Joi.string().uri().when('isVirtual', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

// Review validation schema
const reviewSchema = Joi.object({
  caseId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid case ID format',
    'any.required': 'Case ID is required'
  }),
  rating: Joi.number().integer().min(1).max(5).required().messages({
    'number.min': 'Rating must be at least 1',
    'number.max': 'Rating cannot exceed 5',
    'any.required': 'Rating is required'
  }),
  comment: Joi.string().min(10).max(1000).required().messages({
    'string.min': 'Comment must be at least 10 characters',
    'string.max': 'Comment cannot exceed 1000 characters',
    'any.required': 'Comment is required'
  }),
  aspects: Joi.object({
    communication: Joi.number().integer().min(1).max(5),
    expertise: Joi.number().integer().min(1).max(5),
    responsiveness: Joi.number().integer().min(1).max(5),
    professionalism: Joi.number().integer().min(1).max(5),
    value: Joi.number().integer().min(1).max(5)
  }),
  wouldRecommend: Joi.boolean().default(true),
  isPublic: Joi.boolean().default(true)
});

// Advertisement validation schema
const advertisementSchema = Joi.object({
  title: Joi.string().min(5).max(100).required().messages({
    'string.min': 'Advertisement title must be at least 5 characters',
    'string.max': 'Advertisement title cannot exceed 100 characters',
    'any.required': 'Advertisement title is required'
  }),
  description: Joi.string().min(20).max(500).required().messages({
    'string.min': 'Advertisement description must be at least 20 characters',
    'string.max': 'Advertisement description cannot exceed 500 characters',
    'any.required': 'Advertisement description is required'
  }),
  package: Joi.string().valid('basic', 'premium', 'enterprise').required().messages({
    'any.only': 'Package must be basic, premium, or enterprise',
    'any.required': 'Package is required'
  }),
  duration: Joi.number().integer().min(7).max(365).required().messages({
    'number.min': 'Duration must be at least 7 days',
    'number.max': 'Duration cannot exceed 365 days',
    'any.required': 'Duration is required'
  }),
  startDate: Joi.date().greater('now').required().messages({
    'date.greater': 'Start date must be in the future',
    'any.required': 'Start date is required'
  }),
  targetAudience: Joi.object({
    cities: Joi.array().items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/)),
    serviceTypes: Joi.array().items(Joi.string()),
    ageGroups: Joi.array().items(Joi.string().valid('18-25', '26-35', '36-50', '51-65', '65+')),
    interests: Joi.array().items(Joi.string())
  }),
  budget: Joi.object({
    dailyBudget: Joi.number().min(10).max(1000),
    totalBudget: Joi.number().min(100).max(50000)
  })
});

// City validation schema
const citySchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'City name must be at least 2 characters',
    'string.max': 'City name cannot exceed 100 characters',
    'any.required': 'City name is required'
  }),
  state: Joi.string().min(2).max(100).required().messages({
    'string.min': 'State name must be at least 2 characters',
    'string.max': 'State name cannot exceed 100 characters',
    'any.required': 'State is required'
  }),
  country: Joi.string().min(2).max(100).default('United States'),
  isActive: Joi.boolean().default(true)
});

// Court validation schema
const courtSchema = Joi.object({
  name: Joi.string().min(5).max(200).required().messages({
    'string.min': 'Court name must be at least 5 characters',
    'string.max': 'Court name cannot exceed 200 characters',
    'any.required': 'Court name is required'
  }),
  shortName: Joi.string().max(50),
  type: Joi.string().valid('Supreme Court', 'High Court', 'District Court', 'Session Court', 'Magistrate Court', 'Family Court', 'Commercial Court', 'Labor Court', 'Tribunal').required(),
  cityId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid city ID format',
    'any.required': 'City is required'
  }),
  address: Joi.string().max(500),
  contact: Joi.object({
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
    email: Joi.string().email(),
    website: Joi.string().uri()
  }),
  isActive: Joi.boolean().default(true)
});

// Pagination validation
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().default('-createdAt')
}).unknown(true);

// ObjectId validation
const objectIdSchema = Joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
  'string.pattern.base': 'Invalid ID format'
});

// Middleware functions
const validateRegistration = validate(registrationSchema);
const validateLogin = validate(loginSchema);
const validateLawyerProfile = validate(lawyerProfileSchema);
const validateCaseCreation = validate(caseSchema);
const validateHearingCreation = validate(hearingSchema);
const validateReview = validate(reviewSchema);
const validateAdvertisement = validate(advertisementSchema);
const validateCity = validate(citySchema);
const validateCourt = validate(courtSchema);

const validatePagination = (req, res, next) => {
  const { error, value } = paginationSchema.validate(req.query);
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Pagination validation error',
      errors
    });
  }
  
  req.pagination = value;
  next();
};

const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    const { error } = objectIdSchema.validate(id);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`
      });
    }
    
    next();
  };
};

// Query validation for search parameters
const validateSearchQuery = (req, res, next) => {
  const querySchema = Joi.object({
    search: Joi.string().max(100),
    cities: Joi.alternatives().try(
      Joi.string(),
      Joi.array().items(Joi.string())
    ),
    serviceTypes: Joi.alternatives().try(
      Joi.string(),
      Joi.array().items(Joi.string())
    ),
    courtTypes: Joi.alternatives().try(
      Joi.string(),
      Joi.array().items(Joi.string())
    ),
    minExperience: Joi.number().integer().min(0).max(70),
    maxFee: Joi.number().min(0).max(10000),
    minRating: Joi.number().min(1).max(5),
    availability: Joi.boolean(),
    sort: Joi.string().valid('rating', '-rating', 'experience', '-experience', 'fee', '-fee', 'name'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(12)
  });

  const { error, value } = querySchema.validate(req.query);
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Search query validation error',
      errors
    });
  }
  
  req.validatedQuery = value;
  next();
};

module.exports = {
  validate,
  validateRegistration,
  validateLogin,
  validateLawyerProfile,
  validateCaseCreation,
  validateHearingCreation,
  validateReview,
  validateAdvertisement,
  validateCity,
  validateCourt,
  validatePagination,
  validateObjectId,
  validateSearchQuery
};