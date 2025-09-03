const express = require('express');
const router = express.Router();
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const Case = require('../models/Case');
const City = require('../models/City');
const Court = require('../models/Court');
const Advertisement = require('../models/Advertisement');
const Review = require('../models/Review');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateCity, validateCourt, validatePagination, validateObjectId } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');
const notificationService = require('../services/notificationService');

// Apply admin authentication to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard/stats
// @access  Private (Admin only)
router.get('/dashboard/stats', asyncHandler(async (req, res) => {
  const now = new Date();
  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  // Get user statistics
  const totalUsers = await User.countDocuments();
  const newUsersThisMonth = await User.countDocuments({
    createdAt: { $gte: lastMonth }
  });

  const usersByRole = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get lawyer statistics
  const totalLawyers = await LawyerProfile.countDocuments();
  const approvedLawyers = await LawyerProfile.countDocuments({ isApproved: true });
  const pendingLawyers = await LawyerProfile.countDocuments({ isApproved: false });

  // Get case statistics
  const totalCases = await Case.countDocuments();
  const newCasesThisMonth = await Case.countDocuments({
    createdAt: { $gte: lastMonth }
  });

  const casesByStatus = await Case.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get advertisement statistics
  const totalAds = await Advertisement.countDocuments();
  const activeAds = await Advertisement.countDocuments({ status: 'active' });
  const pendingAds = await Advertisement.countDocuments({ status: 'pending' });

  // Get review statistics
  const totalReviews = await Review.countDocuments();
  const averageRating = await Review.aggregate([
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  // Get revenue statistics (from advertisements)
  const revenueStats = await Advertisement.aggregate([
    {
      $match: {
        paymentStatus: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$amount.value' },
        count: { $sum: 1 }
      }
    }
  ]);

  const monthlyRevenue = await Advertisement.aggregate([
    {
      $match: {
        paymentStatus: 'completed',
        createdAt: { $gte: lastMonth }
      }
    },
    {
      $group: {
        _id: null,
        monthlyRevenue: { $sum: '$amount.value' },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        newThisMonth: newUsersThisMonth,
        byRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      },
      lawyers: {
        total: totalLawyers,
        approved: approvedLawyers,
        pending: pendingLawyers,
        approvalRate: totalLawyers > 0 ? (approvedLawyers / totalLawyers * 100).toFixed(2) : 0
      },
      cases: {
        total: totalCases,
        newThisMonth: newCasesThisMonth,
        byStatus: casesByStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      },
      advertisements: {
        total: totalAds,
        active: activeAds,
        pending: pendingAds
      },
      reviews: {
        total: totalReviews,
        averageRating: averageRating[0]?.avgRating?.toFixed(2) || 0
      },
      revenue: {
        total: revenueStats[0]?.totalRevenue || 0,
        monthly: monthlyRevenue[0]?.monthlyRevenue || 0,
        totalTransactions: revenueStats[0]?.count || 0,
        monthlyTransactions: monthlyRevenue[0]?.count || 0
      }
    }
  });
}));

// @desc    Get pending lawyer approvals
// @route   GET /api/admin/lawyers/pending
// @access  Private (Admin only)
router.get('/lawyers/pending', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;

  const pendingLawyers = await LawyerProfile.find({ isApproved: false })
    .populate('userId', 'name email phone createdAt')
    .populate('cities', 'name state')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await LawyerProfile.countDocuments({ isApproved: false });

  res.json({
    success: true,
    data: {
      lawyers: pendingLawyers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Approve lawyer profile
// @route   PUT /api/admin/lawyers/:id/approve
// @access  Private (Admin only)
router.put('/lawyers/:id/approve', validateObjectId(), asyncHandler(async (req, res) => {
  const { notes } = req.body;

  const lawyer = await LawyerProfile.findById(req.params.id)
    .populate('userId', 'name email');

  if (!lawyer) {
    return res.status(404).json({
      success: false,
      message: 'Lawyer profile not found'
    });
  }

  if (lawyer.isApproved) {
    return res.status(400).json({
      success: false,
      message: 'Lawyer profile is already approved'
    });
  }

  // Approve the lawyer
  lawyer.isApproved = true;
  lawyer.approvedBy = req.user._id;
  lawyer.approvedAt = new Date();
  
  if (notes) {
    lawyer.rejectionReason = undefined; // Clear any previous rejection reason
  }

  await lawyer.save();

  // Send approval notification
  await notificationService.sendProfileApprovalNotification(lawyer.userId._id, true);

  res.json({
    success: true,
    message: 'Lawyer profile approved successfully',
    data: { lawyer }
  });
}));

// @desc    Reject lawyer profile
// @route   PUT /api/admin/lawyers/:id/reject
// @access  Private (Admin only)
router.put('/lawyers/:id/reject', validateObjectId(), asyncHandler(async (req, res) => {
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({
      success: false,
      message: 'Rejection reason is required'
    });
  }

  const lawyer = await LawyerProfile.findById(req.params.id)
    .populate('userId', 'name email');

  if (!lawyer) {
    return res.status(404).json({
      success: false,
      message: 'Lawyer profile not found'
    });
  }

  if (lawyer.isApproved) {
    return res.status(400).json({
      success: false,
      message: 'Cannot reject an approved lawyer profile'
    });
  }

  // Reject the lawyer
  lawyer.rejectionReason = reason;
  await lawyer.save();

  // Send rejection notification
  await notificationService.sendProfileApprovalNotification(lawyer.userId._id, false);

  res.json({
    success: true,
    message: 'Lawyer profile rejected successfully',
    data: { lawyer }
  });
}));

// @desc    Get all lawyers (approved and pending)
// @route   GET /api/admin/lawyers
// @access  Private (Admin only)
router.get('/lawyers', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { status, search } = req.query;

  let query = {};

  // Filter by approval status
  if (status === 'approved') {
    query.isApproved = true;
  } else if (status === 'pending') {
    query.isApproved = false;
  }

  // Build search query
  if (search) {
    const users = await User.find({
      $or: [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ]
    }).select('_id');

    const userIds = users.map(u => u._id);
    query.$or = [
      { userId: { $in: userIds } },
      { about: new RegExp(search, 'i') },
      { barCouncilNumber: new RegExp(search, 'i') }
    ];
  }

  const lawyers = await LawyerProfile.find(query)
    .populate('userId', 'name email phone createdAt isActive')
    .populate('cities', 'name state')
    .populate('approvedBy', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await LawyerProfile.countDocuments(query);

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

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
router.get('/users', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { role, status, search } = req.query;

  let query = {};

  // Filter by role
  if (role && ['client', 'lawyer', 'admin'].includes(role)) {
    query.role = role;
  }

  // Filter by status
  if (status === 'active') {
    query.isActive = true;
  } else if (status === 'inactive') {
    query.isActive = false;
  }

  // Filter by verification status
  if (status === 'verified') {
    query.verified = true;
  } else if (status === 'unverified') {
    query.verified = false;
  }

  // Search query
  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { phone: searchRegex }
    ];
  }

  const users = await User.find(query)
    .select('-passwordHash -refreshTokens')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (Admin only)
router.put('/users/:id/toggle-status', validateObjectId(), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  if (user.role === 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Cannot modify admin user status'
    });
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { user: { id: user._id, isActive: user.isActive } }
  });
}));

// @desc    Get all cities
// @route   GET /api/admin/cities
// @access  Private (Admin only)
router.get('/cities', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { search, state } = req.query;

  let query = {};

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { name: searchRegex },
      { state: searchRegex }
    ];
  }

  if (state) {
    query.state = new RegExp(state, 'i');
  }

  const cities = await City.find(query)
    .populate('addedBy', 'name')
    .sort({ name: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await City.countDocuments(query);

  res.json({
    success: true,
    data: {
      cities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Add new city
// @route   POST /api/admin/cities
// @access  Private (Admin only)
router.post('/cities', validateCity, asyncHandler(async (req, res) => {
  const cityData = {
    ...req.body,
    addedBy: req.user._id
  };

  // Check if city already exists
  const existingCity = await City.findOne({
    name: new RegExp(`^${req.body.name}$`, 'i'),
    state: new RegExp(`^${req.body.state}$`, 'i')
  });

  if (existingCity) {
    return res.status(400).json({
      success: false,
      message: 'City already exists in this state'
    });
  }

  const city = new City(cityData);
  await city.save();

  await city.populate('addedBy', 'name');

  res.status(201).json({
    success: true,
    message: 'City added successfully',
    data: { city }
  });
}));

// @desc    Update city
// @route   PUT /api/admin/cities/:id
// @access  Private (Admin only)
router.put('/cities/:id', validateObjectId(), validateCity, asyncHandler(async (req, res) => {
  const city = await City.findById(req.params.id);

  if (!city) {
    return res.status(404).json({
      success: false,
      message: 'City not found'
    });
  }

  // Check for duplicate name (excluding current city)
  const existingCity = await City.findOne({
    _id: { $ne: city._id },
    name: new RegExp(`^${req.body.name}$`, 'i'),
    state: new RegExp(`^${req.body.state}$`, 'i')
  });

  if (existingCity) {
    return res.status(400).json({
      success: false,
      message: 'City already exists in this state'
    });
  }

  Object.assign(city, req.body);
  await city.save();

  res.json({
    success: true,
    message: 'City updated successfully',
    data: { city }
  });
}));

// @desc    Delete city
// @route   DELETE /api/admin/cities/:id
// @access  Private (Admin only)
router.delete('/cities/:id', validateObjectId(), asyncHandler(async (req, res) => {
  const city = await City.findById(req.params.id);

  if (!city) {
    return res.status(404).json({
      success: false,
      message: 'City not found'
    });
  }

  // Check if city is being used
  const lawyerCount = await LawyerProfile.countDocuments({ cities: city._id });
  const courtCount = await Court.countDocuments({ cityId: city._id });

  if (lawyerCount > 0 || courtCount > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete city. It is being used by ${lawyerCount} lawyers and ${courtCount} courts.`
    });
  }

  await city.deleteOne();

  res.json({
    success: true,
    message: 'City deleted successfully'
  });
}));

// @desc    Get all courts
// @route   GET /api/admin/courts
// @access  Private (Admin only)
router.get('/courts', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { search, cityId, type } = req.query;

  let query = {};

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { name: searchRegex },
      { shortName: searchRegex },
      { type: searchRegex }
    ];
  }

  if (cityId) {
    query.cityId = cityId;
  }

  if (type) {
    query.type = type;
  }

  const courts = await Court.find(query)
    .populate('cityId', 'name state')
    .populate('addedBy', 'name')
    .sort({ name: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Court.countDocuments(query);

  res.json({
    success: true,
    data: {
      courts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Add new court
// @route   POST /api/admin/courts
// @access  Private (Admin only)
router.post('/courts', validateCourt, asyncHandler(async (req, res) => {
  const courtData = {
    ...req.body,
    addedBy: req.user._id
  };

  // Check if court already exists
  const existingCourt = await Court.findOne({
    name: new RegExp(`^${req.body.name}$`, 'i'),
    cityId: req.body.cityId
  });

  if (existingCourt) {
    return res.status(400).json({
      success: false,
      message: 'Court already exists in this city'
    });
  }

  // Validate city exists
  const city = await City.findById(req.body.cityId);
  if (!city) {
    return res.status(400).json({
      success: false,
      message: 'Invalid city selected'
    });
  }

  const court = new Court(courtData);
  await court.save();

  await court.populate('cityId', 'name state');
  await court.populate('addedBy', 'name');

  res.status(201).json({
    success: true,
    message: 'Court added successfully',
    data: { court }
  });
}));

// @desc    Update court
// @route   PUT /api/admin/courts/:id
// @access  Private (Admin only)
router.put('/courts/:id', validateObjectId(), validateCourt, asyncHandler(async (req, res) => {
  const court = await Court.findById(req.params.id);

  if (!court) {
    return res.status(404).json({
      success: false,
      message: 'Court not found'
    });
  }

  // Check for duplicate name (excluding current court)
  const existingCourt = await Court.findOne({
    _id: { $ne: court._id },
    name: new RegExp(`^${req.body.name}$`, 'i'),
    cityId: req.body.cityId
  });

  if (existingCourt) {
    return res.status(400).json({
      success: false,
      message: 'Court already exists in this city'
    });
  }

  // Validate city if changed
  if (req.body.cityId !== court.cityId.toString()) {
    const city = await City.findById(req.body.cityId);
    if (!city) {
      return res.status(400).json({
        success: false,
        message: 'Invalid city selected'
      });
    }
  }

  Object.assign(court, req.body);
  court.lastUpdatedBy = req.user._id;
  await court.save();

  res.json({
    success: true,
    message: 'Court updated successfully',
    data: { court }
  });
}));

// @desc    Delete court
// @route   DELETE /api/admin/courts/:id
// @access  Private (Admin only)
router.delete('/courts/:id', validateObjectId(), asyncHandler(async (req, res) => {
  const court = await Court.findById(req.params.id);

  if (!court) {
    return res.status(404).json({
      success: false,
      message: 'Court not found'
    });
  }

  // Check if court is being used
  const caseCount = await Case.countDocuments({ court: court._id });
  const Hearing = require('../models/Hearing');
  const hearingCount = await Hearing.countDocuments({ court: court._id });

  if (caseCount > 0 || hearingCount > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete court. It is being used by ${caseCount} cases and ${hearingCount} hearings.`
    });
  }

  await court.deleteOne();

  res.json({
    success: true,
    message: 'Court deleted successfully'
  });
}));

// @desc    Get advertisement requests
// @route   GET /api/admin/advertisements
// @access  Private (Admin only)
router.get('/advertisements', validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { status } = req.query;

  let query = {};
  if (status) {
    query.status = status;
  }

  const ads = await Advertisement.find(query)
    .populate({
      path: 'lawyerId',
      populate: {
        path: 'userId',
        select: 'name email phone'
      }
    })
    .populate('approvedBy', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Advertisement.countDocuments(query);

  res.json({
    success: true,
    data: {
      advertisements: ads,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Approve advertisement
// @route   PUT /api/admin/advertisements/:id/approve
// @access  Private (Admin only)
router.put('/advertisements/:id/approve', validateObjectId(), asyncHandler(async (req, res) => {
  const advertisement = await Advertisement.findById(req.params.id)
    .populate({
      path: 'lawyerId',
      populate: {
        path: 'userId',
        select: 'name email'
      }
    });

  if (!advertisement) {
    return res.status(404).json({
      success: false,
      message: 'Advertisement not found'
    });
  }

  if (advertisement.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: 'Advertisement is not pending approval'
    });
  }

  if (advertisement.paymentStatus !== 'completed') {
    return res.status(400).json({
      success: false,
      message: 'Payment not completed for this advertisement'
    });
  }

  await advertisement.approve(req.user._id);

  res.json({
    success: true,
    message: 'Advertisement approved successfully',
    data: { advertisement }
  });
}));

// @desc    Reject advertisement
// @route   PUT /api/admin/advertisements/:id/reject
// @access  Private (Admin only)
router.put('/advertisements/:id/reject', validateObjectId(), asyncHandler(async (req, res) => {
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({
      success: false,
      message: 'Rejection reason is required'
    });
  }

  const advertisement = await Advertisement.findById(req.params.id)
    .populate({
      path: 'lawyerId',
      populate: {
        path: 'userId',
        select: 'name email'
      }
    });

  if (!advertisement) {
    return res.status(404).json({
      success: false,
      message: 'Advertisement not found'
    });
  }

  if (advertisement.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: 'Advertisement is not pending approval'
    });
  }

  await advertisement.reject(reason);

  res.json({
    success: true,
    message: 'Advertisement rejected successfully',
    data: { advertisement }
  });
}));

// @desc    Get platform analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin only)
router.get('/analytics', asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;
  
  let startDate = new Date();
  switch (period) {
    case '7d':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(startDate.getDate() - 90);
      break;
    case '1y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    default:
      startDate.setDate(startDate.getDate() - 30);
  }

  // User registration analytics
  const userRegistrations = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          role: "$role"
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.date": 1 } }
  ]);

  // Case creation analytics
  const caseCreations = await Case.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          status: "$status"
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.date": 1 } }
  ]);

  // Revenue analytics
  const revenueAnalytics = await Advertisement.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        paymentStatus: 'completed'
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
        },
        revenue: { $sum: "$amount.value" },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.date": 1 } }
  ]);

  res.json({
    success: true,
    data: {
      period,
      userRegistrations,
      caseCreations,
      revenueAnalytics
    }
  });
}));

module.exports = router;

