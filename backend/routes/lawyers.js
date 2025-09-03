const express = require('express');
const router = express.Router();
const LawyerProfile = require('../models/LawyerProfile');
const User = require('../models/User');
const City = require('../models/City');
const Advertisement = require('../models/Advertisement');
const { authenticateToken, requireLawyer, requireLawyerOrAdmin } = require('../middleware/auth');
const { validateLawyerProfile, validatePagination, validateObjectId } = require('../middleware/validation');
const { uploadConfigs, processUploadedFiles, validateImageFile, validateDocumentFile } = require('../middleware/upload');
const { asyncHandler } = require('../middleware/errorHandler');
const notificationService = require('../services/notificationService');

// @desc    Get all approved lawyers with search and filters
// @route   GET /api/lawyers
// @access  Public
router.get('/', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit, sort } = req.pagination;
  const { 
    search, 
    cities, 
    serviceTypes, 
    courtTypes, 
    minExperience, 
    maxFee, 
    minRating,
    availability 
  } = req.query;

  // Build query
  let query = { isApproved: true };
  
  // Get user's city for location-based sorting
  const userCity = req.query.userCity;

  // Search by name or about
  if (search) {
    const searchRegex = new RegExp(search, 'i');
    const users = await User.find({
      $or: [
        { name: searchRegex },
        { email: searchRegex }
      ]
    }).select('_id');
    
    const userIds = users.map(u => u._id);
    
    query.$or = [
      { userId: { $in: userIds } },
      { about: searchRegex },
      { languages: { $in: [searchRegex] } }
    ];
  }

  // Filter by cities
  if (cities) {
    const cityIds = Array.isArray(cities) ? cities : cities.split(',');
    query.cities = { $in: cityIds };
  }

  // Filter by service types
  if (serviceTypes) {
    const types = Array.isArray(serviceTypes) ? serviceTypes : serviceTypes.split(',');
    query.serviceTypes = { $in: types };
  }

  // Filter by court types
  if (courtTypes) {
    const types = Array.isArray(courtTypes) ? courtTypes : courtTypes.split(',');
    query.courtTypes = { $in: types };
  }

  // Filter by experience
  if (minExperience) {
    query.experienceYears = { $gte: parseInt(minExperience) };
  }

  // Filter by consultation fee
  if (maxFee) {
    query['fees.consultationFee'] = { $lte: parseInt(maxFee) };
  }

  // Filter by rating
  if (minRating) {
    query['rating.average'] = { $gte: parseFloat(minRating) };
  }

  // Filter by availability
  if (availability === 'true') {
    query['availability.isAvailable'] = true;
  }

  // Get active advertisements for sponsored lawyers
  const activeAds = await Advertisement.findActive({
    showInSearchResults: true,
    cities: cities ? (Array.isArray(cities) ? cities : cities.split(',')) : undefined,
    serviceTypes: serviceTypes ? (Array.isArray(serviceTypes) ? serviceTypes : serviceTypes.split(',')) : undefined
  });

  const sponsoredLawyerIds = activeAds.map(ad => ad.lawyerId);

  // Execute query with pagination
  const lawyers = await LawyerProfile.find(query)
    .populate('userId', 'name email phone lastLogin')
    .populate('cities', 'name state')
    .populate({
      path: 'activeAds',
      match: { 
        status: 'active',
        'displaySettings.showInSearchResults': true
      }
    })
    .sort(buildSortQuery(sort, sponsoredLawyerIds))
    .skip((page - 1) * limit)
    .limit(limit);

  // Get total count for pagination
  const total = await LawyerProfile.countDocuments(query);

  // Separate sponsored and regular lawyers
  const sponsoredLawyers = lawyers.filter(lawyer => 
    sponsoredLawyerIds.some(id => id.toString() === lawyer._id.toString())
  );
  
  const regularLawyers = lawyers.filter(lawyer => 
    !sponsoredLawyerIds.some(id => id.toString() === lawyer._id.toString())
  );

  // Combine with sponsored first
  const sortedLawyers = [...sponsoredLawyers, ...regularLawyers];

  res.json({
    success: true,
    data: {
      lawyers: sortedLawyers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      filters: {
        search,
        cities,
        serviceTypes,
        courtTypes,
        minExperience,
        maxFee,
        minRating,
        availability
      }
    }
  });
}));

// Helper function to build sort query
function buildSortQuery(sort, sponsoredLawyerIds) {
  const sortOptions = {};
  
  // Add sponsored lawyers to top
  if (sponsoredLawyerIds.length > 0) {
    sortOptions._id = { $in: sponsoredLawyerIds };
  }

  switch (sort) {
    case 'rating':
      sortOptions['rating.average'] = -1;
      sortOptions['rating.count'] = -1;
      break;
    case '-rating':
      sortOptions['rating.average'] = 1;
      break;
    case 'experience':
      sortOptions.experienceYears = -1;
      break;
    case '-experience':
      sortOptions.experienceYears = 1;
      break;
    case 'fee':
      sortOptions['fees.consultationFee'] = 1;
      break;
    case '-fee':
      sortOptions['fees.consultationFee'] = -1;
      break;
    case 'name':
      // This would need to be handled differently as name is in User model
      sortOptions.createdAt = -1;
      break;
    default:
      sortOptions['rating.average'] = -1;
      sortOptions.experienceYears = -1;
      sortOptions.createdAt = -1;
  }

  return sortOptions;
}

// @desc    Get service types and court types options
// @route   GET /api/lawyers/options
// @access  Public
router.get('/options', asyncHandler(async (req, res) => {
  const serviceTypes = [
    'Criminal Law', 'Civil Law', 'Family Law', 'Corporate Law', 
    'Property Law', 'Tax Law', 'Labor Law', 'Immigration Law',
    'Intellectual Property', 'Environmental Law', 'Constitutional Law',
    'Banking Law', 'Insurance Law', 'Consumer Protection', 'Human Rights'
  ];

  const courtTypes = [
    'Supreme Court', 'High Court', 'District Court', 'Session Court',
    'Magistrate Court', 'Family Court', 'Commercial Court', 'Labor Court', 'Tribunal'
  ];

  // Get active cities
  const cities = await City.find({ isActive: true })
    .select('name state country')
    .sort({ name: 1 });

  res.json({
    success: true,
    data: {
      serviceTypes,
      courtTypes,
      cities
    }
  });
}));

// @desc    Get lawyer by ID
// @route   GET /api/lawyers/:id
// @access  Public
router.get('/:id', validateObjectId(), asyncHandler(async (req, res) => {
  const lawyer = await LawyerProfile.findById(req.params.id)
    .populate('userId', 'name email phone createdAt lastLogin')
    .populate('cities', 'name state country')
    .populate({
      path: 'activeAds',
      match: { status: 'active' }
    });

  if (!lawyer) {
    return res.status(404).json({
      success: false,
      message: 'Lawyer not found'
    });
  }

  if (!lawyer.isApproved) {
    return res.status(403).json({
      success: false,
      message: 'Lawyer profile is not approved'
    });
  }

  // Get recent reviews
  const Review = require('../models/Review');
  const reviews = await Review.findForLawyer(lawyer._id, {
    limit: 5,
    publicOnly: true,
    sort: { createdAt: -1 }
  });

  // Get rating statistics
  const ratingStats = await Review.getLawyerStats(lawyer._id);

  res.json({
    success: true,
    data: {
      lawyer,
      reviews,
      ratingStats: ratingStats[0] || null
    }
  });
}));

// @desc    Create or update lawyer profile
// @route   POST /api/lawyers/profile
// @access  Private (Lawyer only)
router.post('/profile', 
  authenticateToken, 
  requireLawyer, 
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const profileData = req.body;
    
    console.log('===========================================')
    console.log('Profile creation request for user:', userId)
    console.log('Profile data:', profileData)
    console.log('===========================================')

    // Basic validation
    if (!profileData.about || profileData.about.length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Professional bio must be at least 50 characters'
      });
    }

    if (!profileData.serviceTypes || profileData.serviceTypes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one service type is required'
      });
    }

    if (!profileData.courtTypes || profileData.courtTypes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one court type is required'
      });
    }

    if (!profileData.cities || profileData.cities.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one city is required'
      });
    }

    if (!profileData.experienceYears || profileData.experienceYears < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid experience years are required'
      });
    }

    if (!profileData.barCouncilNumber || profileData.barCouncilNumber.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Bar council number must be at least 5 characters'
      });
    }

    if (!profileData.licenseExpiry) {
      return res.status(400).json({
        success: false,
        message: 'License expiry date is required'
      });
    }

    if (!profileData.fees || !profileData.fees.consultationFee || profileData.fees.consultationFee < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid consultation fee is required'
      });
    }

    if (!profileData.fees || !profileData.fees.hourlyRate || profileData.fees.hourlyRate < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid hourly rate is required'
      });
    }

    // Validate cities exist
    if (profileData.cities && profileData.cities.length > 0) {
      const validCities = await City.countDocuments({
        _id: { $in: profileData.cities },
        isActive: true
      });
      
      if (validCities !== profileData.cities.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more cities are invalid'
        });
      }
    }

    // Check if profile already exists
    let profile = await LawyerProfile.findOne({ userId });
    console.log('Existing profile found:', profile ? 'Yes' : 'No');

    if (profile) {
      console.log('Updating existing profile...');
      // Update existing profile
      Object.assign(profile, profileData);
      
      // Reset approval status if significant changes
      const significantFields = ['barCouncilNumber', 'serviceTypes', 'courtTypes'];
      const hasSignificantChanges = significantFields.some(field => 
        JSON.stringify(profile[field]) !== JSON.stringify(profileData[field])
      );

      if (hasSignificantChanges && profile.isApproved) {
        profile.isApproved = false;
        // Notify about re-approval needed
        try {
          await notificationService.createNotification({
            type: 'profile_update',
            toUserId: userId,
            title: 'Profile Under Review',
            message: 'Your profile updates are under admin review.',
            priority: 'medium',
            channels: { email: { enabled: true }, push: { enabled: true } }
          });
        } catch (error) {
          console.error('Failed to create notification:', error);
        }
      }

      await profile.save();
      console.log('Profile updated successfully');
    } else {
      console.log('Creating new profile...');
      // Create new profile
      profile = new LawyerProfile({
        userId,
        ...profileData,
        isApproved: false, // New profiles need approval
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await profile.save();
      console.log('New profile created successfully with ID:', profile._id);
    }

    // Populate for response
    await profile.populate('userId', 'name email phone');
    await profile.populate('cities', 'name state');

    res.json({
      success: true,
      message: profile.isApproved ? 'Profile updated successfully' : 'Profile created successfully and submitted for approval',
      data: { profile }
    });
  })
);

// @desc    Update lawyer profile with image
// @route   PUT /api/lawyers/profile/image
// @access  Private (Lawyer only)
router.put('/profile/image', 
  authenticateToken, 
  requireLawyer, 
  uploadConfigs.profileImage,
  validateImageFile,
  processUploadedFiles,
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const profileData = req.body;
    
    console.log('Profile image update request for user:', userId);
    console.log('Profile data:', profileData);

    // Check if profile exists
    const profile = await LawyerProfile.findOne({ userId });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found. Please create a profile first.'
      });
    }

    // Update profile data
    if (profileData.about) profile.about = profileData.about;
    if (profileData.serviceTypes) profile.serviceTypes = profileData.serviceTypes;
    if (profileData.courtTypes) profile.courtTypes = profileData.courtTypes;
    if (profileData.cities) profile.cities = profileData.cities;
    if (profileData.experienceYears) profile.experienceYears = profileData.experienceYears;
    if (profileData.fees) profile.fees = profileData.fees;
    if (profileData.barCouncilNumber) profile.barCouncilNumber = profileData.barCouncilNumber;
    if (profileData.licenseExpiry) profile.licenseExpiry = profileData.licenseExpiry;
    if (profileData.availability) profile.availability = profileData.availability;
    if (profileData.languages) profile.languages = profileData.languages;
    if (profileData.education) profile.education = profileData.education;

    // Handle profile image update
    if (req.uploadedFile) {
      profile.profileImage = req.uploadedFile;
    }

    // Reset approval status if significant changes
    const significantFields = ['barCouncilNumber', 'serviceTypes', 'courtTypes'];
    const hasSignificantChanges = significantFields.some(field => 
      JSON.stringify(profile[field]) !== JSON.stringify(profileData[field])
    );

    if (hasSignificantChanges && profile.isApproved) {
      profile.isApproved = false;
      // Notify about re-approval needed
      try {
        await notificationService.createNotification({
          type: 'profile_update',
          toUserId: userId,
          title: 'Profile Under Review',
          message: 'Your profile updates are under admin review.',
          priority: 'medium',
          channels: { email: { enabled: true }, push: { enabled: true } }
        });
      } catch (error) {
        console.error('Failed to create notification:', error);
      }
    }

    profile.updatedAt = new Date();
    await profile.save();

    // Populate for response
    await profile.populate('userId', 'name email phone');
    await profile.populate('cities', 'name state');

    res.json({
      success: true,
      message: profile.isApproved ? 'Profile updated successfully' : 'Profile updated and submitted for approval',
      data: { profile }
    });
  })
);

// @desc    Upload profile documents
// @route   POST /api/lawyers/documents
// @access  Private (Lawyer only)
router.post('/documents',
  authenticateToken,
  requireLawyer,
  uploadConfigs.documents,
  validateDocumentFile,
  processUploadedFiles,
  asyncHandler(async (req, res) => {
    const { type, description } = req.body;
    
    if (!req.uploadedFiles || req.uploadedFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const profile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found'
      });
    }

    // Add documents to profile
    const newDocuments = req.uploadedFiles.map(file => ({
      type: type || 'other',
      filename: file.filename,
      originalName: file.originalName,
      path: file.path,
      size: file.size,
      description: description || ''
    }));

    profile.documents.push(...newDocuments);
    await profile.save();

    res.json({
      success: true,
      message: 'Documents uploaded successfully',
      data: {
        documents: newDocuments
      }
    });
  })
);

// @desc    Delete profile document
// @route   DELETE /api/lawyers/documents/:documentId
// @access  Private (Lawyer only)
router.delete('/documents/:documentId',
  authenticateToken,
  requireLawyer,
  asyncHandler(async (req, res) => {
    const profile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found'
      });
    }

    const document = profile.documents.id(req.params.documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Delete file from filesystem
    const fs = require('fs');
    if (fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }

    document.remove();
    await profile.save();

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  })
);

// @desc    Get lawyer dashboard stats
// @route   GET /api/lawyers/dashboard/stats
// @access  Private (Lawyer only)
router.get('/dashboard/stats',
  authenticateToken,
  requireLawyer,
  asyncHandler(async (req, res) => {
    const Case = require('../models/Case');
    const Review = require('../models/Review');
    const Hearing = require('../models/Hearing');

    const lawyerId = req.user._id;

    // Get case statistics
    const caseStats = await Case.getDashboardStats(lawyerId, 'lawyer');
    
    // Get upcoming hearings
    const upcomingHearings = await Hearing.findUpcoming(lawyerId, 'lawyer', 7);
    
    // Get recent reviews
    const recentReviews = await Review.findForLawyer(lawyerId, {
      limit: 5,
      sort: { createdAt: -1 }
    });

    // Get profile stats
    const profile = await LawyerProfile.findOne({ userId: lawyerId });
    
    // Get total earnings (placeholder - would integrate with actual payment system)
    const totalEarnings = 0; // This would be calculated from completed cases

    res.json({
      success: true,
      data: {
        caseStats,
        upcomingHearings,
        recentReviews,
        profile: {
          isApproved: profile?.isApproved || false,
          rating: profile?.rating || { average: 0, count: 0 },
          totalCases: profile?.totalCases || 0,
          completedCases: profile?.completedCases || 0,
          successRate: profile?.successRate || 0
        },
        totalEarnings,
        profileCompletion: this.calculateProfileCompletion(profile)
      }
    });
  })
);

// Helper function to calculate profile completion percentage
function calculateProfileCompletion(profile) {
  if (!profile) return 0;
  
  const requiredFields = [
    'about', 'serviceTypes', 'courtTypes', 'cities', 
    'experienceYears', 'fees', 'barCouncilNumber', 'licenseExpiry'
  ];
  
  const optionalFields = [
    'profileImage', 'documents', 'languages', 'education'
  ];
  
  let completedRequired = 0;
  let completedOptional = 0;
  
  requiredFields.forEach(field => {
    if (profile[field] && 
        (Array.isArray(profile[field]) ? profile[field].length > 0 : true)) {
      completedRequired++;
    }
  });
  
  optionalFields.forEach(field => {
    if (profile[field] && 
        (Array.isArray(profile[field]) ? profile[field].length > 0 : true)) {
      completedOptional++;
    }
  });
  
  const requiredPercentage = (completedRequired / requiredFields.length) * 80;
  const optionalPercentage = (completedOptional / optionalFields.length) * 20;
  
  return Math.round(requiredPercentage + optionalPercentage);
}

// @desc    Get lawyer's active cases
// @route   GET /api/lawyers/cases
// @access  Private (Lawyer only)
router.get('/cases',
  authenticateToken,
  requireLawyer,
  validatePagination,
  asyncHandler(async (req, res) => {
    const { page, limit } = req.pagination;
    const { status } = req.query;

    const Case = require('../models/Case');
    
    let query = { lawyerId: req.user._id };
    if (status) {
      query.status = status;
    }

    const cases = await Case.find(query)
      .populate('clientId', 'name email phone')
      .populate('court', 'name type')
      .populate('hearings')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Case.countDocuments(query);

    res.json({
      success: true,
      data: {
        cases,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  })
);

// @desc    Search lawyers with advanced filters
// @route   POST /api/lawyers/search
// @access  Public
router.post('/search', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const filters = req.body;

  // Build aggregation pipeline for complex search
  const pipeline = [
    // Match approved lawyers
    { $match: { isApproved: true } },
    
    // Add user details
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    
    // Add city details
    {
      $lookup: {
        from: 'cities',
        localField: 'cities',
        foreignField: '_id',
        as: 'cityDetails'
      }
    },
    
    // Add active ads
    {
      $lookup: {
        from: 'advertisements',
        let: { lawyerId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$lawyerId', '$$lawyerId'] },
              status: 'active',
              startDate: { $lte: new Date() },
              endDate: { $gte: new Date() }
            }
          }
        ],
        as: 'activeAds'
      }
    }
  ];

  // Add search filters
  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    pipeline.push({
      $match: {
        $or: [
          { 'user.name': searchRegex },
          { about: searchRegex },
          { languages: { $in: [searchRegex] } }
        ]
      }
    });
  }

  // Add other filters
  const matchConditions = {};
  
  if (filters.cities && filters.cities.length > 0) {
    matchConditions.cities = { $in: filters.cities.map(id => require('mongoose').Types.ObjectId(id)) };
  }
  
  if (filters.serviceTypes && filters.serviceTypes.length > 0) {
    matchConditions.serviceTypes = { $in: filters.serviceTypes };
  }
  
  if (filters.courtTypes && filters.courtTypes.length > 0) {
    matchConditions.courtTypes = { $in: filters.courtTypes };
  }
  
  if (filters.minExperience) {
    matchConditions.experienceYears = { $gte: parseInt(filters.minExperience) };
  }
  
  if (filters.maxFee) {
    matchConditions['fees.consultationFee'] = { $lte: parseInt(filters.maxFee) };
  }
  
  if (filters.minRating) {
    matchConditions['rating.average'] = { $gte: parseFloat(filters.minRating) };
  }

  if (Object.keys(matchConditions).length > 0) {
    pipeline.push({ $match: matchConditions });
  }

  // Add sorting with sponsored lawyers first
  pipeline.push({
    $addFields: {
      isSponsored: { $gt: [{ $size: '$activeAds' }, 0] },
      sortScore: {
        $add: [
          { $multiply: [{ $cond: [{ $gt: [{ $size: '$activeAds' }, 0] }, 1000, 0] }] },
          { $multiply: ['$rating.average', 100] },
          { $multiply: ['$experienceYears', 10] },
          '$totalCases'
        ]
      }
    }
  });

  pipeline.push({ $sort: { sortScore: -1 } });

  // Add pagination
  pipeline.push({ $skip: (page - 1) * limit });
  pipeline.push({ $limit: limit });

  // Execute aggregation
  const lawyers = await LawyerProfile.aggregate(pipeline);

  // Get total count
  const countPipeline = [...pipeline.slice(0, -2)]; // Remove skip and limit
  countPipeline.push({ $count: 'total' });
  const countResult = await LawyerProfile.aggregate(countPipeline);
  const total = countResult[0]?.total || 0;

  res.json({
    success: true,
    data: {
      lawyers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

module.exports = router;

