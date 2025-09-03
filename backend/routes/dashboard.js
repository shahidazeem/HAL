const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const User = require('../models/User');
const Case = require('../models/Case');
const Message = require('../models/Message');
const Hearing = require('../models/Hearing');
const Payment = require('../models/Payment');

// Client Dashboard Routes
router.get('/client/stats', authenticateToken, requireRole(['client']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  
  // Get client statistics
  const activeCases = await Case.countDocuments({ 
    client: userId, 
    status: { $in: ['active', 'pending'] } 
  });
  
  const totalCases = await Case.countDocuments({ client: userId });
  
  const messages = await Message.countDocuments({ 
    $or: [{ sender: userId }, { recipient: userId }] 
  });
  
  const upcomingHearings = await Hearing.countDocuments({ 
    case: { $in: await Case.find({ client: userId }).select('_id') },
    date: { $gte: new Date() }
  });
  
  const totalSpent = await Payment.aggregate([
    { $match: { client: userId, status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  const savedLawyers = await User.countDocuments({ 
    _id: { $in: req.user.savedLawyers || [] } 
  });

  res.json({
    success: true,
    data: {
      activeCases,
      totalCases,
      messages,
      upcomingHearings,
      totalSpent: totalSpent[0]?.total || 0,
      savedLawyers
    }
  });
}));

router.get('/client/cases', authenticateToken, requireRole(['client']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const cases = await Case.find({ client: userId })
    .populate('lawyer', 'name email')
    .sort({ updatedAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: cases
  });
}));

router.get('/client/messages', authenticateToken, requireRole(['client']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const messages = await Message.find({
    $or: [{ sender: userId }, { recipient: userId }]
  })
    .populate('sender', 'name')
    .populate('recipient', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: messages
  });
}));

router.get('/client/hearings', authenticateToken, requireRole(['client']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const clientCases = await Case.find({ client: userId }).select('_id');
  const caseIds = clientCases.map(c => c._id);
  
  const hearings = await Hearing.find({
    case: { $in: caseIds },
    date: { $gte: new Date() }
  })
    .populate('case', 'title')
    .sort({ date: 1 })
    .limit(10);

  res.json({
    success: true,
    data: hearings
  });
}));

router.get('/client/lawyers', authenticateToken, requireRole(['client']), asyncHandler(async (req, res) => {
  const savedLawyers = await User.find({
    _id: { $in: req.user.savedLawyers || [] },
    role: 'lawyer'
  }).select('name email specialization rating');

  res.json({
    success: true,
    data: savedLawyers
  });
}));

// Lawyer Dashboard Routes
router.get('/lawyer/stats', authenticateToken, requireRole(['lawyer']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  
  const activeCases = await Case.countDocuments({ 
    lawyer: userId, 
    status: { $in: ['active', 'pending'] } 
  });
  
  const totalCases = await Case.countDocuments({ lawyer: userId });
  
  const clients = await Case.distinct('client', { lawyer: userId });
  const uniqueClients = clients.length;
  
  const messages = await Message.countDocuments({ 
    $or: [{ sender: userId }, { recipient: userId }] 
  });
  
  const upcomingHearings = await Hearing.countDocuments({ 
    case: { $in: await Case.find({ lawyer: userId }).select('_id') },
    date: { $gte: new Date() }
  });
  
  const monthlyEarnings = await Payment.aggregate([
    { 
      $match: { 
        lawyer: userId, 
        status: 'completed',
        createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      } 
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  const pendingDocuments = await Case.countDocuments({ 
    lawyer: userId, 
    status: 'pending_documents' 
  });
  
  const successRate = await Case.aggregate([
    { $match: { lawyer: userId, status: 'completed' } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        successful: { $sum: { $cond: [{ $eq: ['$outcome', 'successful'] }, 1, 0] } }
      }
    }
  ]);

  const rate = successRate[0] ? (successRate[0].successful / successRate[0].total * 100) : 0;

  res.json({
    success: true,
    data: {
      activeCases,
      totalCases,
      clients: uniqueClients,
      messages,
      upcomingHearings,
      monthlyEarnings: monthlyEarnings[0]?.total || 0,
      pendingDocuments,
      successRate: Math.round(rate)
    }
  });
}));

router.get('/lawyer/cases', authenticateToken, requireRole(['lawyer']), asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const cases = await Case.find({ lawyerId: userId })
    .populate('clientId', 'name email')
    .sort({ updatedAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: cases
  });
}));

router.get('/lawyer/clients', authenticateToken, requireRole(['lawyer']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const clientIds = await Case.distinct('client', { lawyer: userId });
  
  const clients = await User.find({ _id: { $in: clientIds } })
    .select('name email phone createdAt')
    .sort({ createdAt: -1 })
    .limit(10);

  // Add case count and total spent for each client
  const clientsWithStats = await Promise.all(
    clients.map(async (client) => {
      const caseCount = await Case.countDocuments({ 
        lawyer: userId, 
        client: client._id 
      });
      
      const totalSpent = await Payment.aggregate([
        { 
          $match: { 
            lawyer: userId, 
            client: client._id, 
            status: 'completed' 
          } 
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return {
        ...client.toObject(),
        cases: caseCount,
        totalSpent: totalSpent[0]?.total || 0
      };
    })
  );

  res.json({
    success: true,
    data: clientsWithStats
  });
}));

router.get('/lawyer/billing', authenticateToken, requireRole(['lawyer']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  
  const invoices = await Payment.find({ lawyer: userId })
    .populate('client', 'name email')
    .populate('case', 'title')
    .sort({ createdAt: -1 })
    .limit(10);

  const monthlyRevenue = await Payment.aggregate([
    { 
      $match: { 
        lawyer: userId, 
        status: 'completed',
        createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      } 
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  const pendingAmount = await Payment.aggregate([
    { 
      $match: { 
        lawyer: userId, 
        status: 'pending' 
      } 
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  res.json({
    success: true,
    data: {
      invoices,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      pendingAmount: pendingAmount[0]?.total || 0
    }
  });
}));

router.get('/lawyer/messages', authenticateToken, requireRole(['lawyer']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const messages = await Message.find({
    $or: [{ sender: userId }, { recipient: userId }]
  })
    .populate('sender', 'name')
    .populate('recipient', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: messages
  });
}));

router.get('/lawyer/hearings', authenticateToken, requireRole(['lawyer']), asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const lawyerCases = await Case.find({ lawyer: userId }).select('_id');
  const caseIds = lawyerCases.map(c => c._id);
  
  const hearings = await Hearing.find({
    case: { $in: caseIds },
    date: { $gte: new Date() }
  })
    .populate('case', 'title')
    .populate('client', 'name')
    .sort({ date: 1 })
    .limit(10);

  res.json({
    success: true,
    data: hearings
  });
}));

// Admin Dashboard Routes
router.get('/admin/stats', authenticateToken, requireRole(['admin']), asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalLawyers = await User.countDocuments({ role: 'lawyer' });
  const totalClients = await User.countDocuments({ role: 'client' });
  const activeCases = await Case.countDocuments({ status: { $in: ['active', 'pending'] } });
  
  const monthlyRevenue = await Payment.aggregate([
    { 
      $match: { 
        status: 'completed',
        createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      } 
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  const pendingVerifications = await User.countDocuments({ 
    role: 'lawyer', 
    verified: false 
  });

  res.json({
    success: true,
    data: {
      totalUsers,
      totalLawyers,
      totalClients,
      activeCases,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      pendingVerifications,
      systemHealth: 'excellent',
      activeSessions: Math.floor(Math.random() * 100) + 200, // Mock for now
      storageUsed: '2.3GB', // Mock for now
      uptime: '99.9%' // Mock for now
    }
  });
}));

router.get('/admin/users', authenticateToken, requireRole(['admin']), asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, status } = req.query;
  
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  
  const users = await User.find(filter)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(filter);

  res.json({
    success: true,
    data: {
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    }
  });
}));

router.get('/admin/cases', authenticateToken, requireRole(['admin']), asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  
  const filter = {};
  if (status) filter.status = status;
  
  const cases = await Case.find(filter)
    .populate('client', 'name email')
    .populate('lawyer', 'name email')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Case.countDocuments(filter);

  res.json({
    success: true,
    data: {
      cases,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    }
  });
}));

router.get('/admin/analytics', authenticateToken, requireRole(['admin']), asyncHandler(async (req, res) => {
  const { period = 'monthly' } = req.query;
  
  // Get user growth data
  const userGrowth = await User.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Get case statistics
  const caseStats = await Case.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get revenue data
  const revenueData = await Payment.aggregate([
    { $match: { status: 'completed' } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        revenue: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  res.json({
    success: true,
    data: {
      userGrowth,
      caseStats,
      revenueData
    }
  });
}));

router.get('/admin/alerts', authenticateToken, requireRole(['admin']), asyncHandler(async (req, res) => {
  // Mock system alerts for now
  const alerts = [
    { 
      id: 1, 
      type: 'info', 
      message: 'System running normally', 
      time: new Date().toISOString() 
    }
  ];

  res.json({
    success: true,
    data: alerts
  });
}));

module.exports = router;
