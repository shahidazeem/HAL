const express = require('express');
const router = express.Router();
const Advertisement = require('../models/Advertisement');
const LawyerProfile = require('../models/LawyerProfile');
const { authenticateToken, requireLawyer } = require('../middleware/auth');
const { validateAdvertisement, validatePagination, validateObjectId } = require('../middleware/validation');
const { uploadConfigs, processUploadedFiles, validateImageFile } = require('../middleware/upload');
const { asyncHandler } = require('../middleware/errorHandler');
const paymentService = require('../services/paymentService');
const notificationService = require('../services/notificationService');

// @desc    Get active advertisements for display
// @route   GET /api/ads
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  const { 
    cities, 
    serviceTypes, 
    showOnHomepage, 
    showInSearchResults, 
    showAsPopup,
    limit = 10 
  } = req.query;

  const filters = {};
  
  if (cities) {
    filters.cities = Array.isArray(cities) ? cities : cities.split(',');
  }
  
  if (serviceTypes) {
    filters.serviceTypes = Array.isArray(serviceTypes) ? serviceTypes : serviceTypes.split(',');
  }
  
  if (showOnHomepage !== undefined) {
    filters.showOnHomepage = showOnHomepage === 'true';
  }
  
  if (showInSearchResults !== undefined) {
    filters.showInSearchResults = showInSearchResults === 'true';
  }
  
  if (showAsPopup !== undefined) {
    filters.showAsPopup = showAsPopup === 'true';
  }

  const advertisements = await Advertisement.findActive(filters)
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: {
      advertisements
    }
  });
}));

// @desc    Get advertisement packages and pricing
// @route   GET /api/ads/packages
// @access  Public
router.get('/packages', asyncHandler(async (req, res) => {
  const packages = paymentService.getAdPackagePricing();

  res.json({
    success: true,
    data: {
      packages
    }
  });
}));

// @desc    Get lawyer's advertisements
// @route   GET /api/ads/my-ads
// @access  Private (Lawyer only)
router.get('/my-ads', authenticateToken, requireLawyer, validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { status } = req.query;

  // Get lawyer profile
  const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
  if (!lawyerProfile) {
    return res.status(404).json({
      success: false,
      message: 'Lawyer profile not found'
    });
  }

  let query = { lawyerId: lawyerProfile._id };
  
  if (status) {
    query.status = status;
  }

  const advertisements = await Advertisement.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Advertisement.countDocuments(query);

  res.json({
    success: true,
    data: {
      advertisements,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// @desc    Create advertisement request
// @route   POST /api/ads
// @access  Private (Lawyer only)
router.post('/', 
  authenticateToken, 
  requireLawyer,
  uploadConfigs.adImage,
  validateImageFile,
  processUploadedFiles,
  validateAdvertisement,
  asyncHandler(async (req, res) => {
    // Check if lawyer profile is approved
    const lawyerProfile = await LawyerProfile.findOne({ 
      userId: req.user._id,
      isApproved: true 
    });

    if (!lawyerProfile) {
      return res.status(403).json({
        success: false,
        message: 'Only approved lawyers can create advertisements'
      });
    }

    if (!req.uploadedFile) {
      return res.status(400).json({
        success: false,
        message: 'Advertisement image is required'
      });
    }

    // Calculate end date
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + req.body.duration);

    // Create payment intent
    const paymentResult = await paymentService.createAdPaymentIntent(
      req.body.package,
      req.body.duration,
      lawyerProfile._id,
      {
        title: req.body.title,
        description: req.body.description
      }
    );

    if (!paymentResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create payment intent',
        error: paymentResult.error
      });
    }

    // Create advertisement
    const advertisement = new Advertisement({
      lawyerId: lawyerProfile._id,
      title: req.body.title,
      description: req.body.description,
      image: req.uploadedFile,
      package: req.body.package,
      duration: req.body.duration,
      startDate,
      endDate,
      paymentId: paymentResult.paymentIntent.id,
      amount: {
        value: paymentResult.paymentIntent.amount / 100, // Convert from cents
        currency: paymentResult.paymentIntent.currency
      },
      targetAudience: req.body.targetAudience || {},
      budget: req.body.budget || {},
      displaySettings: {
        showOnHomepage: req.body.package !== 'basic',
        showInSearchResults: true,
        showAsPopup: req.body.package === 'enterprise'
      }
    });

    await advertisement.save();

    res.status(201).json({
      success: true,
      message: 'Advertisement request created successfully',
      data: {
        advertisement,
        paymentIntent: {
          clientSecret: paymentResult.paymentIntent.clientSecret,
          amount: paymentResult.paymentIntent.amount,
          currency: paymentResult.paymentIntent.currency
        }
      }
    });
  })
);

// @desc    Get advertisement by ID
// @route   GET /api/ads/:id
// @access  Private
router.get('/:id', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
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

  // Check access permissions (lawyer owns ad or admin)
  if (req.user.role !== 'admin') {
    const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!lawyerProfile || advertisement.lawyerId._id.toString() !== lawyerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
  }

  res.json({
    success: true,
    data: {
      advertisement
    }
  });
}));

// @desc    Update advertisement
// @route   PUT /api/ads/:id
// @access  Private (Lawyer only)
router.put('/:id', 
  authenticateToken, 
  requireLawyer,
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const { title, description, targetAudience, budget } = req.body;

    const advertisement = await Advertisement.findById(req.params.id);

    if (!advertisement) {
      return res.status(404).json({
        success: false,
        message: 'Advertisement not found'
      });
    }

    // Check ownership
    const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!lawyerProfile || advertisement.lawyerId.toString() !== lawyerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Only allow updates for pending or rejected ads
    if (!['pending', 'rejected'].includes(advertisement.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update advertisement in current status'
      });
    }

    // Update allowed fields
    if (title) advertisement.title = title;
    if (description) advertisement.description = description;
    if (targetAudience) advertisement.targetAudience = targetAudience;
    if (budget) advertisement.budget = budget;

    // Reset status to pending if it was rejected
    if (advertisement.status === 'rejected') {
      advertisement.status = 'pending';
      advertisement.rejectionReason = undefined;
    }

    await advertisement.save();

    res.json({
      success: true,
      message: 'Advertisement updated successfully',
      data: { advertisement }
    });
  })
);

// @desc    Cancel advertisement
// @route   DELETE /api/ads/:id
// @access  Private (Lawyer only)
router.delete('/:id', 
  authenticateToken, 
  requireLawyer,
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const advertisement = await Advertisement.findById(req.params.id);

    if (!advertisement) {
      return res.status(404).json({
        success: false,
        message: 'Advertisement not found'
      });
    }

    // Check ownership
    const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!lawyerProfile || advertisement.lawyerId.toString() !== lawyerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Only allow cancellation for pending, rejected, or active ads
    if (!['pending', 'rejected', 'active'].includes(advertisement.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel advertisement in current status'
      });
    }

    await advertisement.cancel();

    // If payment was completed, initiate refund for remaining days
    if (advertisement.paymentStatus === 'completed' && advertisement.status === 'active') {
      const remainingDays = advertisement.remainingDays;
      if (remainingDays > 0) {
        const refundAmount = Math.round((advertisement.amount.value / advertisement.duration) * remainingDays * 100);
        
        const refundResult = await paymentService.createRefund(
          advertisement.paymentId,
          refundAmount,
          'requested'
        );

        if (refundResult.success) {
          // Update advertisement with refund info
          advertisement.refund = {
            amount: refundAmount / 100,
            refundId: refundResult.refund.id,
            status: refundResult.refund.status
          };
          await advertisement.save();
        }
      }
    }

    res.json({
      success: true,
      message: 'Advertisement cancelled successfully'
    });
  })
);

// @desc    Record advertisement impression
// @route   POST /api/ads/:id/impression
// @access  Public
router.post('/:id/impression', validateObjectId(), asyncHandler(async (req, res) => {
  const advertisement = await Advertisement.findById(req.params.id);

  if (!advertisement) {
    return res.status(404).json({
      success: false,
      message: 'Advertisement not found'
    });
  }

  if (advertisement.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: 'Advertisement is not active'
    });
  }

  // Check if ad should be displayed (budget, schedule, etc.)
  if (!advertisement.shouldDisplay()) {
    return res.status(400).json({
      success: false,
      message: 'Advertisement cannot be displayed at this time'
    });
  }

  await advertisement.recordImpression();

  res.json({
    success: true,
    message: 'Impression recorded successfully'
  });
}));

// @desc    Record advertisement click
// @route   POST /api/ads/:id/click
// @access  Public
router.post('/:id/click', validateObjectId(), asyncHandler(async (req, res) => {
  const advertisement = await Advertisement.findById(req.params.id);

  if (!advertisement) {
    return res.status(404).json({
      success: false,
      message: 'Advertisement not found'
    });
  }

  if (advertisement.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: 'Advertisement is not active'
    });
  }

  await advertisement.recordClick();

  res.json({
    success: true,
    message: 'Click recorded successfully'
  });
}));

// @desc    Record advertisement conversion
// @route   POST /api/ads/:id/conversion
// @access  Public
router.post('/:id/conversion', validateObjectId(), asyncHandler(async (req, res) => {
  const advertisement = await Advertisement.findById(req.params.id);

  if (!advertisement) {
    return res.status(404).json({
      success: false,
      message: 'Advertisement not found'
    });
  }

  if (advertisement.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: 'Advertisement is not active'
    });
  }

  await advertisement.recordConversion();

  res.json({
    success: true,
    message: 'Conversion recorded successfully'
  });
}));

// @desc    Get advertisement analytics
// @route   GET /api/ads/:id/analytics
// @access  Private (Lawyer only)
router.get('/:id/analytics', 
  authenticateToken, 
  requireLawyer,
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const advertisement = await Advertisement.findById(req.params.id);

    if (!advertisement) {
      return res.status(404).json({
        success: false,
        message: 'Advertisement not found'
      });
    }

    // Check ownership
    const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!lawyerProfile || advertisement.lawyerId.toString() !== lawyerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const analytics = {
      impressions: advertisement.metrics.impressions,
      clicks: advertisement.metrics.clicks,
      conversions: advertisement.metrics.conversions,
      ctr: advertisement.performance.ctr,
      conversionRate: advertisement.performance.conversionRate,
      roi: advertisement.performance.roi,
      budget: advertisement.budgetStatus,
      remainingDays: advertisement.remainingDays,
      status: advertisement.status,
      startDate: advertisement.startDate,
      endDate: advertisement.endDate
    };

    res.json({
      success: true,
      data: {
        analytics
      }
    });
  })
);

// @desc    Get lawyer's advertisement analytics summary
// @route   GET /api/ads/analytics/summary
// @access  Private (Lawyer only)
router.get('/analytics/summary', 
  authenticateToken, 
  requireLawyer,
  asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;

    // Get lawyer profile
    const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
    if (!lawyerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found'
      });
    }

    const dateRange = {};
    if (startDate && endDate) {
      dateRange.start = new Date(startDate);
      dateRange.end = new Date(endDate);
    }

    const analytics = await Advertisement.getAnalytics(lawyerProfile._id, dateRange);

    res.json({
      success: true,
      data: {
        analytics: analytics[0] || {
          totalAds: 0,
          totalSpent: 0,
          totalImpressions: 0,
          totalClicks: 0,
          totalConversions: 0,
          averageCTR: 0,
          averageConversionRate: 0,
          statusDistribution: []
        }
      }
    });
  })
);

// @desc    Process payment webhook
// @route   POST /api/ads/webhook/stripe
// @access  Public
router.post('/webhook/stripe', express.raw({type: 'application/json'}), asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  
  const verification = paymentService.verifyWebhookSignature(req.body, sig);
  if (!verification.success) {
    return res.status(400).send(`Webhook signature verification failed: ${verification.error}`);
  }

  const event = verification.event;

  // Process webhook event
  const result = await paymentService.processWebhookEvent(event);
  
  if (result.success) {
    // Update advertisement based on payment event
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const advertisement = await Advertisement.findOne({ paymentId: paymentIntent.id });
      
      if (advertisement) {
        advertisement.paymentStatus = 'completed';
        
        // Auto-approve if within auto-approval criteria
        if (advertisement.shouldAutoApprove()) {
          await advertisement.approve(null); // No specific admin approval
        }
        
        await advertisement.save();
      }
    }
  }

  res.json({ received: true });
}));

module.exports = router;

