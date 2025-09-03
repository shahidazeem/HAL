const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Case = require('../models/Case');
const LawyerProfile = require('../models/LawyerProfile');
const { authenticateToken, requireClient } = require('../middleware/auth');
const { validateReview, validatePagination, validateObjectId } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create review for lawyer
// @route   POST /api/reviews
// @access  Private (Client only)
router.post('/', authenticateToken, requireClient, validateReview, asyncHandler(async (req, res) => {
  const { caseId, rating, comment, aspects, wouldRecommend, isPublic } = req.body;

  // Verify case exists and belongs to client
  const caseDoc = await Case.findById(caseId)
    .populate('lawyerId', 'name');

  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  if (caseDoc.clientId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You can only review cases you are involved in'
    });
  }

  if (caseDoc.status !== 'completed') {
    return res.status(400).json({
      success: false,
      message: 'You can only review completed cases'
    });
  }

  if (caseDoc.ratingGiven) {
    return res.status(400).json({
      success: false,
      message: 'You have already reviewed this case'
    });
  }

  if (!caseDoc.lawyerId) {
    return res.status(400).json({
      success: false,
      message: 'No lawyer assigned to this case'
    });
  }

  // Create review
  const review = new Review({
    caseId,
    clientId: req.user._id,
    lawyerId: caseDoc.lawyerId._id,
    rating,
    comment,
    aspects,
    wouldRecommend,
    isPublic: isPublic !== undefined ? isPublic : true
  });

  await review.save();

  // Populate for response
  await review.populate('client', 'name');
  await review.populate('lawyer', 'name');
  await review.populate('case', 'title');

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully',
    data: { review }
  });
}));

// @desc    Get reviews for a lawyer
// @route   GET /api/reviews/lawyer/:lawyerId
// @access  Public
router.get('/lawyer/:lawyerId', validateObjectId('lawyerId'), validatePagination, asyncHandler(async (req, res) => {
  const { lawyerId } = req.params;
  const { page, limit } = req.pagination;
  const { sort = '-createdAt' } = req.query;

  // Verify lawyer exists
  const lawyer = await LawyerProfile.findById(lawyerId)
    .populate('userId', 'name');

  if (!lawyer) {
    return res.status(404).json({
      success: false,
      message: 'Lawyer not found'
    });
  }

  const options = {
    limit,
    publicOnly: true,
    sort: { [sort.startsWith('-') ? sort.substring(1) : sort]: sort.startsWith('-') ? -1 : 1 }
  };

  const reviews = await Review.findForLawyer(lawyerId, options)
    .skip((page - 1) * limit);

  const total = await Review.countDocuments({
    lawyerId,
    status: 'active',
    isPublic: true
  });

  // Get rating statistics
  const ratingStats = await Review.getLawyerStats(lawyerId);
  const ratingDistribution = await Review.getRatingDistribution(lawyerId);

  res.json({
    success: true,
    data: {
      lawyer: {
        id: lawyer._id,
        name: lawyer.userId.name,
        rating: lawyer.rating
      },
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      statistics: ratingStats[0] || null,
      ratingDistribution
    }
  });
}));

// @desc    Get review by ID
// @route   GET /api/reviews/:id
// @access  Public
router.get('/:id', validateObjectId(), asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id)
    .populate('client', 'name')
    .populate('lawyer', 'name')
    .populate('case', 'title caseType');

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (!review.isPublic && review.status === 'active') {
    return res.status(403).json({
      success: false,
      message: 'This review is private'
    });
  }

  res.json({
    success: true,
    data: { review }
  });
}));

// @desc    Mark review as helpful
// @route   POST /api/reviews/:id/helpful
// @access  Private
router.post('/:id/helpful', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (review.clientId.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'You cannot mark your own review as helpful'
    });
  }

  await review.markHelpful(req.user._id);

  res.json({
    success: true,
    message: 'Review marked as helpful',
    data: {
      helpfulCount: review.helpful.count
    }
  });
}));

// @desc    Remove helpful mark from review
// @route   DELETE /api/reviews/:id/helpful
// @access  Private
router.delete('/:id/helpful', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  await review.removeHelpful(req.user._id);

  res.json({
    success: true,
    message: 'Helpful mark removed',
    data: {
      helpfulCount: review.helpful.count
    }
  });
}));

// @desc    Flag review
// @route   POST /api/reviews/:id/flag
// @access  Private
router.post('/:id/flag', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const { reason } = req.body;

  if (!reason || !['inappropriate', 'spam', 'false', 'offensive', 'other'].includes(reason)) {
    return res.status(400).json({
      success: false,
      message: 'Valid reason is required'
    });
  }

  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (review.clientId.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'You cannot flag your own review'
    });
  }

  await review.flagReview(reason, req.user._id);

  res.json({
    success: true,
    message: 'Review flagged successfully'
  });
}));

// @desc    Add lawyer response to review
// @route   POST /api/reviews/:id/response
// @access  Private (Lawyer only)
router.post('/:id/response', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Response message is required'
    });
  }

  if (message.length > 500) {
    return res.status(400).json({
      success: false,
      message: 'Response cannot exceed 500 characters'
    });
  }

  const review = await Review.findById(req.params.id)
    .populate('lawyer', 'userId');

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  // Check if user is the lawyer being reviewed
  if (review.lawyer.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You can only respond to reviews about you'
    });
  }

  if (review.response.message) {
    return res.status(400).json({
      success: false,
      message: 'You have already responded to this review'
    });
  }

  await review.addResponse(message);

  res.json({
    success: true,
    message: 'Response added successfully',
    data: {
      response: review.response
    }
  });
}));

// @desc    Get client's reviews
// @route   GET /api/reviews/my-reviews
// @access  Private (Client only)
router.get('/my-reviews', authenticateToken, requireClient, validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;

  const reviews = await Review.find({ clientId: req.user._id })
    .populate('lawyer', 'name')
    .populate('case', 'title caseType')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Review.countDocuments({ clientId: req.user._id });

  res.json({
    success: true,
    data: {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Client only)
router.put('/:id', authenticateToken, requireClient, validateObjectId(), asyncHandler(async (req, res) => {
  const { rating, comment, aspects, wouldRecommend, isPublic } = req.body;

  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (review.clientId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You can only update your own reviews'
    });
  }

  // Check if review is too old to edit (e.g., 30 days)
  const editTimeLimit = 30 * 24 * 60 * 60 * 1000; // 30 days
  if (Date.now() - review.createdAt.getTime() > editTimeLimit) {
    return res.status(400).json({
      success: false,
      message: 'Review is too old to edit'
    });
  }

  // Update fields
  if (rating !== undefined) review.rating = rating;
  if (comment !== undefined) review.comment = comment;
  if (aspects !== undefined) review.aspects = aspects;
  if (wouldRecommend !== undefined) review.wouldRecommend = wouldRecommend;
  if (isPublic !== undefined) review.isPublic = isPublic;

  await review.save();

  res.json({
    success: true,
    message: 'Review updated successfully',
    data: { review }
  });
}));

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Client only)
router.delete('/:id', authenticateToken, requireClient, validateObjectId(), asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (review.clientId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own reviews'
    });
  }

  await review.deleteOne();

  res.json({
    success: true,
    message: 'Review deleted successfully'
  });
}));

module.exports = router;

