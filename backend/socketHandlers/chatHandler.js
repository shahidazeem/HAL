const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Case = require('../models/Case');
const Message = require('../models/Message');

// Store active connections
const activeConnections = new Map();

const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.userId).select('-passwordHash');
    
    if (!user || !user.isActive || !user.verified) {
      return next(new Error('Authentication error: Invalid user'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error: Invalid token'));
  }
};

const chatHandler = (io) => {
  // Apply authentication middleware
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`User ${socket.user.name} connected with socket ID: ${socket.id}`);
    
    // Store active connection
    activeConnections.set(socket.user._id.toString(), {
      socketId: socket.id,
      user: socket.user,
      connectedAt: new Date()
    });

    // Join user to their personal room for notifications
    socket.join(`user_${socket.user._id}`);

    // Handle joining a case chat room
    socket.on('join_case', async (data) => {
      try {
        const { caseId } = data;
        
        if (!caseId) {
          socket.emit('error', { message: 'Case ID is required' });
          return;
        }

        // Verify user has access to this case
        const caseDoc = await Case.findById(caseId);
        if (!caseDoc) {
          socket.emit('error', { message: 'Case not found' });
          return;
        }

        const userId = socket.user._id.toString();
        const hasAccess = (
          socket.user.role === 'admin' ||
          caseDoc.clientId.toString() === userId ||
          (caseDoc.lawyerId && caseDoc.lawyerId.toString() === userId)
        );

        if (!hasAccess) {
          socket.emit('error', { message: 'Access denied to this case' });
          return;
        }

        // Join the case room
        socket.join(`case_${caseId}`);
        socket.currentCaseId = caseId;

        // Mark messages as delivered for this user
        await Message.updateMany(
          {
            caseId,
            receiverId: userId,
            isDelivered: false
          },
          {
            isDelivered: true,
            deliveredAt: new Date()
          }
        );

        // Get recent messages
        const messages = await Message.getChatMessages(caseId, userId, {
          limit: 50,
          sortOrder: -1
        });

        socket.emit('case_joined', {
          caseId,
          messages: messages.reverse()
        });

        // Notify other users in the case that this user is online
        socket.to(`case_${caseId}`).emit('user_online', {
          userId,
          userName: socket.user.name
        });

      } catch (error) {
        console.error('Error joining case:', error);
        socket.emit('error', { message: 'Failed to join case chat' });
      }
    });

    // Handle leaving a case chat room
    socket.on('leave_case', (data) => {
      const { caseId } = data;
      
      if (caseId && socket.currentCaseId === caseId) {
        socket.leave(`case_${caseId}`);
        socket.currentCaseId = null;

        // Notify other users that this user went offline
        socket.to(`case_${caseId}`).emit('user_offline', {
          userId: socket.user._id.toString(),
          userName: socket.user.name
        });
      }
    });

    // Handle sending a message
    socket.on('send_message', async (data) => {
      try {
        const { caseId, content, type = 'text', replyTo } = data;

        if (!caseId || !content) {
          socket.emit('error', { message: 'Case ID and content are required' });
          return;
        }

        // Verify user has access to this case
        const caseDoc = await Case.findById(caseId)
          .populate('clientId', 'name')
          .populate('lawyerId', 'name');

        if (!caseDoc) {
          socket.emit('error', { message: 'Case not found' });
          return;
        }

        const userId = socket.user._id.toString();
        const hasAccess = (
          socket.user.role === 'admin' ||
          caseDoc.clientId._id.toString() === userId ||
          (caseDoc.lawyerId && caseDoc.lawyerId._id.toString() === userId)
        );

        if (!hasAccess) {
          socket.emit('error', { message: 'Access denied to this case' });
          return;
        }

        // Determine receiver
        let receiverId;
        if (userId === caseDoc.clientId._id.toString()) {
          receiverId = caseDoc.lawyerId?._id;
        } else {
          receiverId = caseDoc.clientId._id;
        }

        if (!receiverId) {
          socket.emit('error', { message: 'No receiver for this message' });
          return;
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

        // Emit message to all users in the case room
        io.to(`case_${caseId}`).emit('new_message', message);

        // Send push notification to receiver if they're not online
        const receiverConnection = activeConnections.get(receiverId.toString());
        if (!receiverConnection) {
          // Receiver is offline, send push notification
          const notificationService = require('../services/notificationService');
          await notificationService.createNotification({
            type: 'new_message',
            toUserId: receiverId,
            fromUserId: userId,
            title: 'New Message',
            message: `${socket.user.name}: ${content.substring(0, 100)}${content.length > 100 ? '...' : ''}`,
            caseId,
            priority: 'medium',
            channels: {
              push: { enabled: true },
              email: { enabled: false },
              sms: { enabled: false }
            },
            actionUrl: `/cases/${caseId}`,
            actionText: 'View Chat'
          });
        }

        socket.emit('message_sent', { messageId: message._id });

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle message typing indicator
    socket.on('typing_start', (data) => {
      const { caseId } = data;
      
      if (caseId && socket.currentCaseId === caseId) {
        socket.to(`case_${caseId}`).emit('user_typing', {
          userId: socket.user._id.toString(),
          userName: socket.user.name
        });
      }
    });

    socket.on('typing_stop', (data) => {
      const { caseId } = data;
      
      if (caseId && socket.currentCaseId === caseId) {
        socket.to(`case_${caseId}`).emit('user_stopped_typing', {
          userId: socket.user._id.toString(),
          userName: socket.user.name
        });
      }
    });

    // Handle marking messages as read
    socket.on('mark_messages_read', async (data) => {
      try {
        const { caseId } = data;
        
        if (!caseId) {
          socket.emit('error', { message: 'Case ID is required' });
          return;
        }

        await Message.markAllAsRead(caseId, socket.user._id);

        // Notify sender that messages were read
        socket.to(`case_${caseId}`).emit('messages_read', {
          userId: socket.user._id.toString(),
          caseId
        });

      } catch (error) {
        console.error('Error marking messages as read:', error);
        socket.emit('error', { message: 'Failed to mark messages as read' });
      }
    });

    // Handle message reactions
    socket.on('add_reaction', async (data) => {
      try {
        const { messageId, emoji } = data;

        if (!messageId || !emoji) {
          socket.emit('error', { message: 'Message ID and emoji are required' });
          return;
        }

        const message = await Message.findById(messageId);
        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        // Verify user has access to this message
        const userId = socket.user._id.toString();
        if (message.senderId.toString() !== userId && message.receiverId.toString() !== userId) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        await message.addReaction(userId, emoji);

        // Broadcast reaction to case room
        io.to(`case_${message.caseId}`).emit('reaction_added', {
          messageId,
          userId,
          emoji,
          reactions: message.reactions
        });

      } catch (error) {
        console.error('Error adding reaction:', error);
        socket.emit('error', { message: 'Failed to add reaction' });
      }
    });

    // Handle removing reactions
    socket.on('remove_reaction', async (data) => {
      try {
        const { messageId } = data;

        if (!messageId) {
          socket.emit('error', { message: 'Message ID is required' });
          return;
        }

        const message = await Message.findById(messageId);
        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        const userId = socket.user._id.toString();
        await message.removeReaction(userId);

        // Broadcast reaction removal to case room
        io.to(`case_${message.caseId}`).emit('reaction_removed', {
          messageId,
          userId,
          reactions: message.reactions
        });

      } catch (error) {
        console.error('Error removing reaction:', error);
        socket.emit('error', { message: 'Failed to remove reaction' });
      }
    });

    // Handle editing messages
    socket.on('edit_message', async (data) => {
      try {
        const { messageId, newContent } = data;

        if (!messageId || !newContent) {
          socket.emit('error', { message: 'Message ID and new content are required' });
          return;
        }

        const message = await Message.findById(messageId);
        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        // Only sender can edit their own message
        if (message.senderId.toString() !== socket.user._id.toString()) {
          socket.emit('error', { message: 'You can only edit your own messages' });
          return;
        }

        // Check if message is too old to edit (e.g., 15 minutes)
        const editTimeLimit = 15 * 60 * 1000; // 15 minutes
        if (Date.now() - message.createdAt.getTime() > editTimeLimit) {
          socket.emit('error', { message: 'Message is too old to edit' });
          return;
        }

        await message.editContent(newContent);

        // Broadcast edit to case room
        io.to(`case_${message.caseId}`).emit('message_edited', {
          messageId,
          newContent,
          editedAt: message.editedAt,
          isEdited: message.isEdited
        });

      } catch (error) {
        console.error('Error editing message:', error);
        socket.emit('error', { message: 'Failed to edit message' });
      }
    });

    // Handle deleting messages
    socket.on('delete_message', async (data) => {
      try {
        const { messageId, deleteFor = 'me' } = data; // 'me' or 'everyone'

        if (!messageId) {
          socket.emit('error', { message: 'Message ID is required' });
          return;
        }

        const message = await Message.findById(messageId);
        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        const userId = socket.user._id.toString();

        // Check permissions
        if (deleteFor === 'everyone' && message.senderId.toString() !== userId) {
          socket.emit('error', { message: 'You can only delete your own messages for everyone' });
          return;
        }

        if (deleteFor === 'everyone') {
          await message.deleteForEveryone();
          
          // Broadcast deletion to case room
          io.to(`case_${message.caseId}`).emit('message_deleted', {
            messageId,
            deletedFor: 'everyone'
          });
        } else {
          await message.deleteFor(userId);
          
          // Only notify the user who deleted it
          socket.emit('message_deleted', {
            messageId,
            deletedFor: 'me'
          });
        }

      } catch (error) {
        console.error('Error deleting message:', error);
        socket.emit('error', { message: 'Failed to delete message' });
      }
    });

    // Handle getting message history
    socket.on('get_message_history', async (data) => {
      try {
        const { caseId, page = 1, limit = 50 } = data;

        if (!caseId) {
          socket.emit('error', { message: 'Case ID is required' });
          return;
        }

        const messages = await Message.getChatMessages(caseId, socket.user._id, {
          skip: (page - 1) * limit,
          limit,
          sortOrder: -1
        });

        socket.emit('message_history', {
          caseId,
          messages: messages.reverse(),
          page,
          hasMore: messages.length === limit
        });

      } catch (error) {
        console.error('Error getting message history:', error);
        socket.emit('error', { message: 'Failed to get message history' });
      }
    });

    // Handle searching messages
    socket.on('search_messages', async (data) => {
      try {
        const { caseId, searchTerm } = data;

        if (!caseId || !searchTerm) {
          socket.emit('error', { message: 'Case ID and search term are required' });
          return;
        }

        const messages = await Message.searchMessages(caseId, searchTerm, socket.user._id);

        socket.emit('search_results', {
          caseId,
          searchTerm,
          messages
        });

      } catch (error) {
        console.error('Error searching messages:', error);
        socket.emit('error', { message: 'Failed to search messages' });
      }
    });

    // Handle file upload in chat
    socket.on('upload_file', async (data) => {
      try {
        const { caseId, fileInfo } = data;

        if (!caseId || !fileInfo) {
          socket.emit('error', { message: 'Case ID and file info are required' });
          return;
        }

        // This would typically be handled by a separate file upload endpoint
        // The client would upload the file first, then send the file info via socket
        
        const message = new Message({
          caseId,
          senderId: socket.user._id,
          receiverId: data.receiverId,
          content: fileInfo.originalName,
          type: 'file',
          file: fileInfo
        });

        await message.save();
        await message.populate('sender', 'name role');
        await message.populate('receiver', 'name role');

        // Emit file message to case room
        io.to(`case_${caseId}`).emit('new_message', message);

        socket.emit('file_uploaded', { messageId: message._id });

      } catch (error) {
        console.error('Error uploading file:', error);
        socket.emit('error', { message: 'Failed to upload file' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`User ${socket.user.name} disconnected: ${reason}`);
      
      // Remove from active connections
      activeConnections.delete(socket.user._id.toString());

      // Notify case room if user was in a case
      if (socket.currentCaseId) {
        socket.to(`case_${socket.currentCaseId}`).emit('user_offline', {
          userId: socket.user._id.toString(),
          userName: socket.user.name
        });
      }
    });

    // Send initial connection confirmation
    socket.emit('connected', {
      userId: socket.user._id,
      userName: socket.user.name,
      userRole: socket.user.role
    });
  });

  // Function to send notification to specific user
  const sendNotificationToUser = (userId, notification) => {
    io.to(`user_${userId}`).emit('notification', notification);
  };

  // Function to get online users count
  const getOnlineUsersCount = () => {
    return activeConnections.size;
  };

  // Function to get online users for a case
  const getOnlineUsersForCase = (caseId) => {
    const caseRoom = io.sockets.adapter.rooms.get(`case_${caseId}`);
    if (!caseRoom) return [];

    const onlineUsers = [];
    for (const socketId of caseRoom) {
      const socket = io.sockets.sockets.get(socketId);
      if (socket && socket.user) {
        onlineUsers.push({
          userId: socket.user._id.toString(),
          userName: socket.user.name,
          userRole: socket.user.role
        });
      }
    }
    return onlineUsers;
  };

  // Expose utility functions
  return {
    sendNotificationToUser,
    getOnlineUsersCount,
    getOnlineUsersForCase,
    activeConnections
  };
};

module.exports = chatHandler;

