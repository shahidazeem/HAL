const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get users by role (for lawyers to fetch clients)
// @route   GET /api/users
// @access  Private (Authenticated users)
router.get('/', authenticateToken, validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { role, search } = req.query;

  let query = { isActive: true };

  // Filter by role
  if (role && ['client', 'lawyer', 'admin'].includes(role)) {
    query.role = role;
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
    .select('name email phone role verified isActive')
    .sort({ name: 1 })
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

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private (Authenticated users)
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name email phone role verified isActive createdAt');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.json({
    success: true,
    data: user
  });
}));

module.exports = router;
