const express = require('express');
const router = express.Router();
const Case = require('../models/Case');
const Hearing = require('../models/Hearing');
const LawyerProfile = require('../models/LawyerProfile');
const Court = require('../models/Court');
const { authenticateToken, requireClient, requireLawyer, requireLawyerOrAdmin } = require('../middleware/auth');
const { validateCaseCreation, validateHearingCreation, validatePagination, validateObjectId } = require('../middleware/validation');
const { uploadConfigs, processUploadedFiles, validateDocumentFile } = require('../middleware/upload');
const { asyncHandler } = require('../middleware/errorHandler');
const notificationService = require('../services/notificationService');

// @desc    Get user's cases
// @route   GET /api/cases
// @access  Private
router.get('/', authenticateToken, validatePagination, asyncHandler(async (req, res) => {
  const { page, limit } = req.pagination;
  const { status, search } = req.query;
  const userId = req.user._id;
  const userRole = req.user.role;

  // Build query based on user role
  let query = {};
  if (userRole === 'client') {
    query.clientId = userId;
  } else if (userRole === 'lawyer') {
    query.lawyerId = userId;
  } else if (userRole === 'admin') {
    // Admin can see all cases
  }

  // Add status filter
  if (status) {
    query.status = status;
  }

  // Add search filter
  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { caseNumber: searchRegex }
    ];
  }

  const cases = await Case.find(query)
    .populate('clientId', 'name email phone')
    .populate('lawyerId', 'name email phone')
    .populate('court', 'name type address')
    .populate({
      path: 'hearings',
      options: { sort: { date: 1 } },
      populate: {
        path: 'court',
        select: 'name'
      }
    })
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
}));

// @desc    Create new case
// @route   POST /api/cases
// @access  Private (Client or Lawyer)
router.post('/', authenticateToken, validateCaseCreation, asyncHandler(async (req, res) => {
  const userRole = req.user.role;
  
  // Handle case creation based on user role
  let caseData = { ...req.body };
  
  if (userRole === 'client') {
    // Client creating a case - they are the client
    caseData.clientId = req.user._id;
    caseData.status = 'pending'; // Client cases start as pending
  } else if (userRole === 'lawyer') {
    // Lawyer creating a case - they are the lawyer
    caseData.lawyerId = req.user._id;
    caseData.status = 'in_progress'; // Lawyer cases start as in progress
    // If no client specified, create a placeholder or require client
    if (!caseData.clientId) {
      return res.status(400).json({
        success: false,
        message: 'Client ID is required when creating a case as a lawyer'
      });
    }
  } else {
    return res.status(403).json({
      success: false,
      message: 'Only clients and lawyers can create cases'
    });
  }

  // Validate court if provided
  if (caseData.court) {
    const court = await Court.findById(caseData.court);
    if (!court || !court.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Invalid court selected'
      });
    }
  }

  const newCase = new Case(caseData);
  await newCase.save();

  // Populate for response
  await newCase.populate('clientId', 'name email phone');
  await newCase.populate('lawyerId', 'name email phone');
  await newCase.populate('court', 'name type address');

  res.status(201).json({
    success: true,
    message: 'Case created successfully',
    data: { case: newCase }
  });
}));

// @desc    Get case by ID
// @route   GET /api/cases/:id
// @access  Private
router.get('/:id', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const caseDoc = await Case.findById(req.params.id)
    .populate('clientId', 'name email phone')
    .populate('lawyerId', 'name email phone')
    .populate('court', 'name type address')
    .populate({
      path: 'hearings',
      options: { sort: { date: 1 } },
      populate: [
        {
          path: 'court',
          select: 'name type'
        },
        {
          path: 'hearingNotes.createdBy',
          select: 'name email'
        }
      ]
    });

  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  // Check access permissions
  const userId = req.user._id.toString();
  const userRole = req.user.role;
  
  if (userRole !== 'admin' && 
      caseDoc.clientId._id.toString() !== userId && 
      (!caseDoc.lawyerId || caseDoc.lawyerId._id.toString() !== userId)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Get case messages count
  const Message = require('../models/Message');
  const messageCount = await Message.countDocuments({
    caseId: caseDoc._id,
    isDeleted: false
  });

  // Get unread messages count for current user
  const unreadCount = await Message.getUnreadCount(caseDoc._id, userId);

  res.json({
    success: true,
    data: {
      case: caseDoc,
      messageCount,
      unreadCount
    }
  });
}));

// @desc    Request lawyer for case
// @route   POST /api/cases/:id/request-lawyer
// @access  Private (Client only)
router.post('/:id/request-lawyer', authenticateToken, requireClient, validateObjectId(), asyncHandler(async (req, res) => {
  const { lawyerId, message } = req.body;

  if (!lawyerId) {
    return res.status(400).json({
      success: false,
      message: 'Lawyer ID is required'
    });
  }

  // Get case and verify ownership
  const caseDoc = await Case.findById(req.params.id);
  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  if (caseDoc.clientId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  if (caseDoc.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: 'Case is not available for lawyer assignment'
    });
  }

  // Verify lawyer exists and is approved
  const lawyer = await LawyerProfile.findOne({
    userId: lawyerId,
    isApproved: true
  }).populate('userId', 'name email');

  if (!lawyer) {
    return res.status(404).json({
      success: false,
      message: 'Lawyer not found or not approved'
    });
  }

  // Update case with lawyer request
  caseDoc.lawyerId = lawyerId;
  caseDoc.status = 'pending'; // Keep as pending until lawyer accepts
  if (message) {
    caseDoc.clientNotes = message;
  }
  await caseDoc.save();

  // Send notification to lawyer
  await notificationService.sendNewCaseRequestNotification(
    lawyerId,
    caseDoc._id,
    req.user.name
  );

  res.json({
    success: true,
    message: 'Case request sent to lawyer successfully'
  });
}));

// @desc    Accept case (Lawyer)
// @route   PUT /api/cases/:id/accept
// @access  Private (Lawyer only)
router.put('/:id/accept', authenticateToken, requireLawyer, validateObjectId(), asyncHandler(async (req, res) => {
  const { estimatedDuration, estimatedCost, lawyerNotes } = req.body;

  const caseDoc = await Case.findById(req.params.id)
    .populate('clientId', 'name email phone');

  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  if (!caseDoc.lawyerId || caseDoc.lawyerId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'This case was not assigned to you'
    });
  }

  if (caseDoc.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: 'Case cannot be accepted in current status'
    });
  }

  // Accept the case
  await caseDoc.acceptCase(req.user._id);
  
  // Update additional fields
  if (estimatedDuration) caseDoc.estimatedDuration = estimatedDuration;
  if (estimatedCost) caseDoc.estimatedCost = estimatedCost;
  if (lawyerNotes) caseDoc.lawyerNotes = lawyerNotes;
  
  await caseDoc.save();

  // Update lawyer profile stats
  const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
  if (lawyerProfile) {
    lawyerProfile.totalCases += 1;
    await lawyerProfile.save();
  }

  // Send notification to client
  await notificationService.sendCaseAcceptedNotification(
    caseDoc.clientId._id,
    caseDoc._id,
    req.user.name
  );

  res.json({
    success: true,
    message: 'Case accepted successfully',
    data: { case: caseDoc }
  });
}));

// @desc    Reject case (Lawyer)
// @route   PUT /api/cases/:id/reject
// @access  Private (Lawyer only)
router.put('/:id/reject', authenticateToken, requireLawyer, validateObjectId(), asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const caseDoc = await Case.findById(req.params.id)
    .populate('clientId', 'name email phone');

  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  if (!caseDoc.lawyerId || caseDoc.lawyerId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'This case was not assigned to you'
    });
  }

  if (caseDoc.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: 'Case cannot be rejected in current status'
    });
  }

  // Reject the case
  await caseDoc.rejectCase();
  
  if (reason) {
    caseDoc.lawyerNotes = reason;
    await caseDoc.save();
  }

  // Send notification to client
  await notificationService.sendCaseRejectedNotification(
    caseDoc.clientId._id,
    caseDoc._id,
    req.user.name
  );

  res.json({
    success: true,
    message: 'Case rejected successfully'
  });
}));

// @desc    Close case
// @route   PUT /api/cases/:id/close
// @access  Private (Lawyer only)
router.put('/:id/close', authenticateToken, requireLawyer, validateObjectId(), asyncHandler(async (req, res) => {
  const { result, resultDescription } = req.body;

  if (!result || !['success', 'failed', 'settled', 'dismissed'].includes(result)) {
    return res.status(400).json({
      success: false,
      message: 'Valid result is required (success, failed, settled, dismissed)'
    });
  }

  const caseDoc = await Case.findById(req.params.id)
    .populate('clientId', 'name email phone');

  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  if (!caseDoc.lawyerId || caseDoc.lawyerId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  if (!['accepted', 'in_progress'].includes(caseDoc.status)) {
    return res.status(400).json({
      success: false,
      message: 'Case cannot be closed in current status'
    });
  }

  // Close the case
  await caseDoc.closeCase(result, resultDescription);

  // Update lawyer profile stats
  const lawyerProfile = await LawyerProfile.findOne({ userId: req.user._id });
  if (lawyerProfile) {
    if (result === 'success') {
      lawyerProfile.completedCases += 1;
    } else if (result === 'failed') {
      lawyerProfile.failedCases += 1;
    }
    lawyerProfile.calculateSuccessRate();
    await lawyerProfile.save();
  }

  // Send notification to client
  await notificationService.sendCaseUpdateNotification(
    caseDoc._id,
    caseDoc.clientId._id,
    `Your case has been closed with result: ${result}`,
    req.user._id
  );

  res.json({
    success: true,
    message: 'Case closed successfully',
    data: { case: caseDoc }
  });
}));

// @desc    Add hearing to case
// @route   POST /api/cases/:id/hearings
// @access  Private (Lawyer only)
router.post('/:id/hearings', 
  authenticateToken, 
  requireLawyer, 
  validateObjectId(),
  validateHearingCreation,
  asyncHandler(async (req, res) => {
    const caseDoc = await Case.findById(req.params.id);

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    if (!caseDoc.lawyerId || caseDoc.lawyerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (!['accepted', 'in_progress'].includes(caseDoc.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot add hearing to case in current status'
      });
    }

    // Validate court
    const court = await Court.findById(req.body.court);
    if (!court || !court.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Invalid court selected'
      });
    }

    // Create hearing
    const hearing = new Hearing({
      ...req.body,
      caseId: caseDoc._id,
      createdBy: req.user._id
    });

    await hearing.save();

    // Add hearing to case
    caseDoc.hearings.push(hearing._id);
    
    // Update case status to in_progress if it was accepted
    if (caseDoc.status === 'accepted') {
      caseDoc.status = 'in_progress';
    }
    
    await caseDoc.save();

    // Populate hearing for response
    await hearing.populate('court', 'name type address');

    // Send notification to client
    await notificationService.sendCaseUpdateNotification(
      caseDoc._id,
      caseDoc.clientId,
      `A new hearing has been scheduled for ${hearing.date.toDateString()} at ${hearing.time}`,
      req.user._id
    );

    res.status(201).json({
      success: true,
      message: 'Hearing added successfully',
      data: { hearing }
    });
  })
);

// @desc    Upload case documents
// @route   POST /api/cases/:id/documents
// @access  Private
router.post('/:id/documents',
  authenticateToken,
  validateObjectId(),
  uploadConfigs.evidence,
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

    const caseDoc = await Case.findById(req.params.id)
      .populate('clientId', 'name')
      .populate('lawyerId', 'name');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check access permissions
    const userId = req.user._id.toString();
    const userRole = req.user.role;
    
    if (userRole !== 'admin' && 
        caseDoc.clientId._id.toString() !== userId && 
        (!caseDoc.lawyerId || caseDoc.lawyerId._id.toString() !== userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Add documents to case
    const newDocuments = req.uploadedFiles.map(file => ({
      type: type || 'document',
      filename: file.filename,
      originalName: file.originalName,
      path: file.path,
      size: file.size,
      uploadedBy: req.user._id,
      description: description || ''
    }));

    caseDoc.caseFiles.push(...newDocuments);
    await caseDoc.save();

    // Send notification to other party
    const otherPartyId = userId === caseDoc.clientId._id.toString() 
      ? caseDoc.lawyerId?._id 
      : caseDoc.clientId._id;

    if (otherPartyId) {
      await notificationService.sendDocumentUploadedNotification(
        otherPartyId,
        caseDoc._id,
        newDocuments[0].originalName,
        req.user.name
      );
    }

    res.json({
      success: true,
      message: 'Documents uploaded successfully',
      data: {
        documents: newDocuments
      }
    });
  })
);

// @desc    Delete case document
// @route   DELETE /api/cases/:id/documents/:documentId
// @access  Private
router.delete('/:id/documents/:documentId',
  authenticateToken,
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const caseDoc = await Case.findById(req.params.id);

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check access permissions
    const userId = req.user._id.toString();
    const userRole = req.user.role;
    
    if (userRole !== 'admin' && 
        caseDoc.clientId.toString() !== userId && 
        (!caseDoc.lawyerId || caseDoc.lawyerId.toString() !== userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const document = caseDoc.caseFiles.id(req.params.documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Only allow deletion by uploader or admin
    if (userRole !== 'admin' && document.uploadedBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete documents you uploaded'
      });
    }

    // Delete file from filesystem
    const fs = require('fs');
    if (fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }

    document.remove();
    await caseDoc.save();

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  })
);

// @desc    Get case timeline
// @route   GET /api/cases/:id/timeline
// @access  Private
router.get('/:id/timeline', authenticateToken, validateObjectId(), asyncHandler(async (req, res) => {
  const caseDoc = await Case.findById(req.params.id)
    .populate('clientId', 'name')
    .populate('lawyerId', 'name')
    .populate({
      path: 'hearings',
      options: { sort: { date: 1 } },
      populate: {
        path: 'court',
        select: 'name'
      }
    });

  if (!caseDoc) {
    return res.status(404).json({
      success: false,
      message: 'Case not found'
    });
  }

  // Check access permissions
  const userId = req.user._id.toString();
  const userRole = req.user.role;
  
  if (userRole !== 'admin' && 
      caseDoc.clientId._id.toString() !== userId && 
      (!caseDoc.lawyerId || caseDoc.lawyerId._id.toString() !== userId)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Build timeline events
  const timeline = [];

  // Case created
  timeline.push({
    type: 'case_created',
    date: caseDoc.createdAt,
    title: 'Case Created',
    description: `Case "${caseDoc.title}" was created by ${caseDoc.clientId.name}`,
    user: caseDoc.clientId.name
  });

  // Case accepted
  if (caseDoc.acceptedAt) {
    timeline.push({
      type: 'case_accepted',
      date: caseDoc.acceptedAt,
      title: 'Case Accepted',
      description: `Case was accepted by ${caseDoc.lawyerId?.name || 'lawyer'}`,
      user: caseDoc.lawyerId?.name
    });
  }

  // Hearings
  caseDoc.hearings.forEach(hearing => {
    timeline.push({
      type: 'hearing_scheduled',
      date: hearing.createdAt,
      title: 'Hearing Scheduled',
      description: `Hearing "${hearing.title}" scheduled for ${hearing.date.toDateString()}`,
      hearing: {
        id: hearing._id,
        title: hearing.title,
        date: hearing.date,
        time: hearing.time,
        court: hearing.court?.name
      }
    });
  });

  // Document uploads
  caseDoc.caseFiles.forEach(file => {
    timeline.push({
      type: 'document_uploaded',
      date: file.uploadedAt,
      title: 'Document Uploaded',
      description: `Document "${file.originalName}" was uploaded`,
      document: {
        id: file._id,
        name: file.originalName,
        type: file.type
      }
    });
  });

  // Case closed
  if (caseDoc.closedAt) {
    timeline.push({
      type: 'case_closed',
      date: caseDoc.closedAt,
      title: 'Case Closed',
      description: `Case was closed with result: ${caseDoc.result}`,
      result: caseDoc.result
    });
  }

  // Sort timeline by date
  timeline.sort((a, b) => new Date(a.date) - new Date(b.date));

  res.json({
    success: true,
    data: {
      timeline
    }
  });
}));

// @desc    Update case (Lawyer only)
// @route   PUT /api/cases/:id
// @access  Private (Lawyer only)
router.put('/:id', 
  authenticateToken, 
  requireLawyer, 
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const { status, nextHearingDate, notes } = req.body;

    const caseDoc = await Case.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('lawyerId', 'name email');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Verify the lawyer owns this case
    if (caseDoc.lawyerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own cases'
      });
    }

    // Update status if provided
    if (status && ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      const oldStatus = caseDoc.status;
      caseDoc.status = status;
      
      // Send notification for status change
      if (oldStatus !== status && caseDoc.clientId) {
        const message = `Your case status has been updated from ${oldStatus} to ${status}`;
        await notificationService.sendCaseUpdateNotification(
          caseDoc._id,
          caseDoc.clientId._id,
          message,
          req.user._id
        );
      }
    }

    // Update next hearing date if provided
    if (nextHearingDate) {
      caseDoc.nextHearingDate = new Date(nextHearingDate);
    }

    // Update notes if provided
    if (notes !== undefined) {
      caseDoc.notes = notes;
    }

    await caseDoc.save();

    res.json({
      success: true,
      message: 'Case updated successfully',
      data: { case: caseDoc }
    });
  })
);

// @desc    Update case status (Admin only)
// @route   PUT /api/cases/:id/status
// @access  Private (Admin only)
router.put('/:id/status', 
  authenticateToken, 
  requireLawyerOrAdmin, 
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const { status, reason } = req.body;

    if (!status || !['pending', 'accepted', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status provided'
      });
    }

    const caseDoc = await Case.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('lawyerId', 'name email');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const oldStatus = caseDoc.status;
    caseDoc.status = status;
    
    if (reason) {
      caseDoc.lawyerNotes = caseDoc.lawyerNotes 
        ? `${caseDoc.lawyerNotes}\n\nStatus updated: ${reason}`
        : `Status updated: ${reason}`;
    }

    await caseDoc.save();

    // Send notifications
    const message = `Your case status has been updated from ${oldStatus} to ${status}`;
    
    if (caseDoc.clientId) {
      await notificationService.sendCaseUpdateNotification(
        caseDoc._id,
        caseDoc.clientId._id,
        message,
        req.user._id
      );
    }

    if (caseDoc.lawyerId && req.user.role === 'admin') {
      await notificationService.sendCaseUpdateNotification(
        caseDoc._id,
        caseDoc.lawyerId._id,
        message,
        req.user._id
      );
    }

    res.json({
      success: true,
      message: 'Case status updated successfully',
      data: { case: caseDoc }
    });
  })
);

// @desc    Delete case
// @route   DELETE /api/cases/:id
// @access  Private (Case owner or Admin)
router.delete('/:id', 
  authenticateToken, 
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const caseDoc = await Case.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('lawyerId', 'name email');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check access permissions
    const userId = req.user._id.toString();
    const userRole = req.user.role;
    
    if (userRole !== 'admin' && 
        caseDoc.clientId._id.toString() !== userId && 
        (!caseDoc.lawyerId || caseDoc.lawyerId._id.toString() !== userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own cases.'
      });
    }

    // Check if case can be deleted (not completed or in progress)
    if (caseDoc.status === 'completed' || caseDoc.status === 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete case that is completed or in progress'
      });
    }

    // Delete related data (hearings, messages, etc.)
    const Hearing = require('../models/Hearing');
    const Message = require('../models/Message');
    
    await Hearing.deleteMany({ caseId: caseDoc._id });
    await Message.deleteMany({ caseId: caseDoc._id });

    // Delete the case
    await Case.findByIdAndDelete(caseDoc._id);

    res.json({
      success: true,
      message: 'Case deleted successfully'
    });
  })
);

// @desc    Add note to hearing
// @route   POST /api/cases/:caseId/hearings/:hearingId/notes
// @access  Private (Case participants)
router.post('/:caseId/hearings/:hearingId/notes',
  authenticateToken,
  validateObjectId(),
  asyncHandler(async (req, res) => {
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Note content is required'
      });
    }

    // Find the case and verify access
    const caseDoc = await Case.findById(req.params.caseId);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check access permissions
    const userId = req.user._id.toString();
    const userRole = req.user.role;
    
    if (userRole !== 'admin' && 
        caseDoc.clientId.toString() !== userId && 
        (!caseDoc.lawyerId || caseDoc.lawyerId.toString() !== userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Find the hearing
    const Hearing = require('../models/Hearing');
    const hearing = await Hearing.findById(req.params.hearingId);
    
    if (!hearing) {
      return res.status(404).json({
        success: false,
        message: 'Hearing not found'
      });
    }

    // Verify the hearing belongs to this case
    if (hearing.caseId.toString() !== req.params.caseId) {
      return res.status(400).json({
        success: false,
        message: 'Hearing does not belong to this case'
      });
    }

    // Add note to hearing
    const newNote = {
      content: note.trim(),
      createdBy: req.user._id,
      createdAt: new Date()
    };

    if (!hearing.hearingNotes) {
      hearing.hearingNotes = [];
    }
    
    hearing.hearingNotes.push(newNote);
    await hearing.save();

    // Populate the note with user info
    await hearing.populate('hearingNotes.createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Note added successfully',
      data: { 
        note: newNote,
        hearing: hearing
      }
    });
  })
);

// @desc    Get upcoming hearings
// @route   GET /api/cases/hearings/upcoming
// @access  Private
router.get('/hearings/upcoming', authenticateToken, asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;
  const userId = req.user._id;
  const userRole = req.user.role;

  try {
    // Use the Hearing model's findUpcoming method
    const upcomingHearings = await Hearing.findUpcoming(userId, userRole, parseInt(days));
    
    res.json({
      success: true,
      data: upcomingHearings
    });
  } catch (error) {
    console.error('Error fetching upcoming hearings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming hearings'
    });
  }
}));

module.exports = router;

