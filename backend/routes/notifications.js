const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { authenticateToken } = require('../middleware/auth');
const { validatePagination, validateObjectId } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', authenticateToken, validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { type, unreadOnly } = req.query;

  const options = {
    limit,
    unreadOnly: unreadOnly === 'true'
  };

  if (type) {
    options.type = type;
  }

  const notifications = await Notification.findForUser(req.user._id, options)
    .skip((page - 1) * limit);

  const total = await Notification.countDocuments({
    toUserId: req.user._id,
    ...(type && { type }),
    ...(unreadOnly === 'true' && { isRead: false })
  });

  const unreadCount = await Notification.countDocuments({
    toUserId: req.user._id,
    isRead: false
  });

  res.json({
    success: true,
    data: {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      unreadCount
    }
  });
}));

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
router.put('/:id/read', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  if (notification.toUserId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  await notification.markAsRead();

  res.json({
    success: true,
    message: 'Notification marked as read'
  });
}));

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
router.put('/read-all', authenticateToken, asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { toUserId: req.user._id, isRead: false },
    { 
      isRead: true, 
      readAt: new Date() 
    }
  );

  res.json({
    success: true,
    message: 'All notifications marked as read',
    data: {
      modifiedCount: result.modifiedCount
    }
  });
}));

module.exports = router;

