const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Case = require('../models/Case');
const { authenticateToken } = require('../middleware/auth');
const { validatePagination, validateObjectId } = require('../middleware/validation');
const { uploadConfigs, processUploadedFiles, validateDocumentFile } = require('../middleware/upload');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get chat messages for a case
// @route   GET /api/chat/case/:caseId
// @access  Private
router.get('/case/:caseId', 
  authenticateToken, 
  validateObjectId('caseId'),
  validatePagination,
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const { page, limit } = req.pagination;
    const userId = req.user._id;

    // Verify user has access to this case
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const hasAccess = (
      req.user.role === 'admin' ||
      caseDoc.clientId.toString() === userId.toString() ||
      (caseDoc.lawyerId && caseDoc.lawyerId.toString() === userId.toString())
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this case'
      });
    }

    // Get messages with pagination
    const messages = await Message.getChatMessages(caseId, userId, {
      skip: (page - 1) * limit,
      limit,
      sortOrder: -1
    });

    // Get total count
    const total = await Message.countDocuments({
      caseId,
      isDeleted: false,
      deletedFor: { $ne: userId }
    });

    // Get unread count
    const unreadCount = await Message.getUnreadCount(caseId, userId);

    res.json({
      success: true,
      data: {
        messages: messages.reverse(), // Return in chronological order
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        unreadCount
      }
    });
  })
);

// @desc    Send a chat message
// @route   POST /api/chat/case/:caseId/message
// @access  Private
router.post('/case/:caseId/message',
  authenticateToken,
  validateObjectId('caseId'),
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const { content, type = 'text', replyTo } = req.body;
    const userId = req.user._id;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Verify user has access to this case
    const caseDoc = await Case.findById(caseId)
      .populate('clientId', 'name')
      .populate('lawyerId', 'name');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const hasAccess = (
      req.user.role === 'admin' ||
      caseDoc.clientId._id.toString() === userId.toString() ||
      (caseDoc.lawyerId && caseDoc.lawyerId._id.toString() === userId.toString())
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this case'
      });
    }

    // Determine receiver
    let receiverId;
    if (userId.toString() === caseDoc.clientId._id.toString()) {
      receiverId = caseDoc.lawyerId?._id;
    } else {
      receiverId = caseDoc.clientId._id;
    }

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: 'No receiver for this message'
      });
    }

    // Create message
    const message = new Message({
      caseId,
      senderId: userId,
      receiverId,
      content,
      type,
      replyTo: replyTo || undefined
    });

    await message.save();

    // Populate message for response
    await message.populate('sender', 'name role');
    await message.populate('receiver', 'name role');
    if (replyTo) {
      await message.populate('replyTo', 'content sender');
    }

    // Emit via Socket.IO if available
    const { io } = require('../server');
    if (io) {
      io.to(`case_${caseId}`).emit('new_message', message);
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: { message }
    });
  })
);

// @desc    Upload file for chat
// @route   POST /api/chat/case/:caseId/file
// @access  Private
router.post('/case/:caseId/file',
  authenticateToken,
  validateObjectId('caseId'),
  uploadConfigs.chatFile,
  processUploadedFiles,
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const { description } = req.body;
    const userId = req.user._id;

    if (!req.uploadedFile) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Verify user has access to this case
    const caseDoc = await Case.findById(caseId)
      .populate('clientId', 'name')
      .populate('lawyerId', 'name');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const hasAccess = (
      req.user.role === 'admin' ||
      caseDoc.clientId._id.toString() === userId.toString() ||
      (caseDoc.lawyerId && caseDoc.lawyerId._id.toString() === userId.toString())
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this case'
      });
    }

    // Determine receiver
    let receiverId;
    if (userId.toString() === caseDoc.clientId._id.toString()) {
      receiverId = caseDoc.lawyerId?._id;
    } else {
      receiverId = caseDoc.clientId._id;
    }

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: 'No receiver for this message'
      });
    }

    // Determine file type based on mime type
    const fileType = req.uploadedFile.mimeType.startsWith('image/') ? 'image' : 
                     req.uploadedFile.mimeType.startsWith('video/') ? 'video' :
                     req.uploadedFile.mimeType.startsWith('audio/') ? 'audio' : 'file';

    // Create file message
    const message = new Message({
      caseId,
      senderId: userId,
      receiverId,
      content: description || req.uploadedFile.originalName,
      type: fileType,
      file: req.uploadedFile
    });

    await message.save();

    // Populate message for response
    await message.populate('sender', 'name role');
    await message.populate('receiver', 'name role');

    // Emit via Socket.IO if available
    const { io } = require('../server');
    if (io) {
      io.to(`case_${caseId}`).emit('new_message', message);
    }

    res.status(201).json({
      success: true,
      message: 'File uploaded and sent successfully',
      data: { message }
    });
  })
);

// @desc    Mark messages as read
// @route   PUT /api/chat/case/:caseId/read
// @access  Private
router.put('/case/:caseId/read',
  authenticateToken,
  validateObjectId('caseId'),
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const userId = req.user._id;

    // Verify user has access to this case
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const hasAccess = (
      req.user.role === 'admin' ||
      caseDoc.clientId.toString() === userId.toString() ||
      (caseDoc.lawyerId && caseDoc.lawyerId.toString() === userId.toString())
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this case'
      });
    }

    // Mark messages as read
    const result = await Message.markAllAsRead(caseId, userId);

    // Emit via Socket.IO if available
    const { io } = require('../server');
    if (io) {
      io.to(`case_${caseId}`).emit('messages_read', {
        userId: userId.toString(),
        caseId
      });
    }

    res.json({
      success: true,
      message: 'Messages marked as read',
      data: {
        modifiedCount: result.modifiedCount
      }
    });
  })
);

// @desc    Search messages in a case
// @route   GET /api/chat/case/:caseId/search
// @access  Private
router.get('/case/:caseId/search',
  authenticateToken,
  validateObjectId('caseId'),
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const { q: searchTerm } = req.query;
    const userId = req.user._id;

    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
    }

    // Verify user has access to this case
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const hasAccess = (
      req.user.role === 'admin' ||
      caseDoc.clientId.toString() === userId.toString() ||
      (caseDoc.lawyerId && caseDoc.lawyerId.toString() === userId.toString())
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this case'
      });
    }

    // Search messages
    const messages = await Message.searchMessages(caseId, searchTerm, userId);

    res.json({
      success: true,
      data: {
        searchTerm,
        messages
      }
    });
  })
);

// @desc    Get message statistics for a case
// @route   GET /api/chat/case/:caseId/stats
// @access  Private
router.get('/case/:caseId/stats',
  authenticateToken,
  validateObjectId('caseId'),
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const userId = req.user._id;

    // Verify user has access to this case
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const hasAccess = (
      req.user.role === 'admin' ||
      caseDoc.clientId.toString() === userId.toString() ||
      (caseDoc.lawyerId && caseDoc.lawyerId.toString() === userId.toString())
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this case'
      });
    }

    // Get message statistics
    const stats = await Message.getMessageStats(caseId);

    res.json({
      success: true,
      data: {
        stats: stats[0] || {
          totalMessages: 0,
          textMessages: 0,
          fileMessages: 0,
          unreadMessages: 0,
          lastMessageDate: null,
          firstMessageDate: null
        }
      }
    });
  })
);

// @desc    Delete a message
// @route   DELETE /api/chat/message/:messageId
// @access  Private
router.delete('/message/:messageId',
  authenticateToken,
  validateObjectId('messageId'),
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const { deleteFor = 'me' } = req.body; // 'me' or 'everyone'
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check permissions
    if (deleteFor === 'everyone' && message.senderId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages for everyone'
      });
    }

    if (deleteFor === 'everyone') {
      await message.deleteForEveryone();
      
      // Emit via Socket.IO if available
      const { io } = require('../server');
      if (io) {
        io.to(`case_${message.caseId}`).emit('message_deleted', {
          messageId,
          deletedFor: 'everyone'
        });
      }
    } else {
      await message.deleteFor(userId);
    }

    res.json({
      success: true,
      message: `Message deleted ${deleteFor === 'everyone' ? 'for everyone' : 'for you'}`
    });
  })
);

// @desc    Edit a message
// @route   PUT /api/chat/message/:messageId
// @access  Private
router.put('/message/:messageId',
  authenticateToken,
  validateObjectId('messageId'),
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'New content is required'
      });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Only sender can edit their own message
    if (message.senderId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own messages'
      });
    }

    // Check if message is too old to edit (e.g., 15 minutes)
    const editTimeLimit = 15 * 60 * 1000; // 15 minutes
    if (Date.now() - message.createdAt.getTime() > editTimeLimit) {
      return res.status(400).json({
        success: false,
        message: 'Message is too old to edit'
      });
    }

    await message.editContent(content);

    // Emit via Socket.IO if available
    const { io } = require('../server');
    if (io) {
      io.to(`case_${message.caseId}`).emit('message_edited', {
        messageId,
        newContent: content,
        editedAt: message.editedAt,
        isEdited: message.isEdited
      });
    }

    res.json({
      success: true,
      message: 'Message edited successfully',
      data: {
        messageId,
        content,
        editedAt: message.editedAt,
        isEdited: message.isEdited
      }
    });
  })
);

// @desc    Add reaction to a message
// @route   POST /api/chat/message/:messageId/reaction
// @access  Private
router.post('/message/:messageId/reaction',
  authenticateToken,
  validateObjectId('messageId'),
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.user._id;

    if (!emoji) {
      return res.status(400).json({
        success: false,
        message: 'Emoji is required'
      });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Verify user has access to this message
    if (message.senderId.toString() !== userId.toString() && 
        message.receiverId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await message.addReaction(userId, emoji);

    // Emit via Socket.IO if available
    const { io } = require('../server');
    if (io) {
      io.to(`case_${message.caseId}`).emit('reaction_added', {
        messageId,
        userId: userId.toString(),
        emoji,
        reactions: message.reactions
      });
    }

    res.json({
      success: true,
      message: 'Reaction added successfully',
      data: {
        reactions: message.reactions
      }
    });
  })
);

// @desc    Remove reaction from a message
// @route   DELETE /api/chat/message/:messageId/reaction
// @access  Private
router.delete('/message/:messageId/reaction',
  authenticateToken,
  validateObjectId('messageId'),
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.removeReaction(userId);

    // Emit via Socket.IO if available
    const { io } = require('../server');
    if (io) {
      io.to(`case_${message.caseId}`).emit('reaction_removed', {
        messageId,
        userId: userId.toString(),
        reactions: message.reactions
      });
    }

    res.json({
      success: true,
      message: 'Reaction removed successfully',
      data: {
        reactions: message.reactions
      }
    });
  })
);

module.exports = router;

