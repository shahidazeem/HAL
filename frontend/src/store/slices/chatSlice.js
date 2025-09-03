import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import chatService from '../../services/chatService'

// Async thunks
export const getCaseMessages = createAsyncThunk(
  'chat/getCaseMessages',
  async ({ caseId, page = 1 }, { rejectWithValue }) => {
    try {
      const response = await chatService.getCaseMessages(caseId, page)
      return { ...response.data, caseId, page }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get messages')
    }
  }
)

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ caseId, content, type = 'text', replyTo }, { rejectWithValue }) => {
    try {
      const response = await chatService.sendMessage(caseId, { content, type, replyTo })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send message')
    }
  }
)

export const uploadChatFile = createAsyncThunk(
  'chat/uploadFile',
  async ({ caseId, file, description }, { rejectWithValue }) => {
    try {
      const response = await chatService.uploadFile(caseId, file, description)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'File upload failed')
    }
  }
)

export const markMessagesAsRead = createAsyncThunk(
  'chat/markAsRead',
  async (caseId, { rejectWithValue }) => {
    try {
      const response = await chatService.markMessagesAsRead(caseId)
      return { caseId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark messages as read')
    }
  }
)

export const searchMessages = createAsyncThunk(
  'chat/searchMessages',
  async ({ caseId, searchTerm }, { rejectWithValue }) => {
    try {
      const response = await chatService.searchMessages(caseId, searchTerm)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed')
    }
  }
)

export const deleteMessage = createAsyncThunk(
  'chat/deleteMessage',
  async ({ messageId, deleteFor = 'me' }, { rejectWithValue }) => {
    try {
      const response = await chatService.deleteMessage(messageId, deleteFor)
      return { messageId, deleteFor, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete message')
    }
  }
)

export const editMessage = createAsyncThunk(
  'chat/editMessage',
  async ({ messageId, content }, { rejectWithValue }) => {
    try {
      const response = await chatService.editMessage(messageId, content)
      return { messageId, content, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to edit message')
    }
  }
)

export const addReaction = createAsyncThunk(
  'chat/addReaction',
  async ({ messageId, emoji }, { rejectWithValue }) => {
    try {
      const response = await chatService.addReaction(messageId, emoji)
      return { messageId, emoji, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add reaction')
    }
  }
)

export const removeReaction = createAsyncThunk(
  'chat/removeReaction',
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await chatService.removeReaction(messageId)
      return { messageId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove reaction')
    }
  }
)

const initialState = {
  // Current active chat
  activeCaseId: null,
  messages: [],
  messagesLoading: false,
  messagesError: null,
  hasMoreMessages: true,
  
  // Message pagination
  currentPage: 1,
  totalPages: 1,
  
  // Typing indicators
  typingUsers: [],
  
  // Online users in current case
  onlineUsers: [],
  
  // Unread counts per case
  unreadCounts: {},
  
  // Search
  searchResults: [],
  searchLoading: false,
  searchQuery: '',
  
  // File upload
  uploadProgress: 0,
  isUploading: false,
  uploadError: null,
  
  // Call state
  isInCall: false,
  callType: null, // 'audio' or 'video'
  callParticipants: [],
  callStatus: 'idle', // 'idle', 'calling', 'ringing', 'connected', 'ended'
  
  // Message composition
  replyingTo: null,
  draftMessage: '',
  
  // Socket connection
  isConnected: false,
  connectionError: null,
  
  // Chat settings
  chatSettings: {
    notifications: true,
    soundEnabled: true,
    autoScroll: true,
    showTimestamps: true,
    messagePreview: true,
  },
  
  // Recent chats
  recentChats: [],
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Socket connection
    setConnected: (state, action) => {
      state.isConnected = action.payload
      if (action.payload) {
        state.connectionError = null
      }
    },
    setConnectionError: (state, action) => {
      state.connectionError = action.payload
      state.isConnected = false
    },
    
    // Active case
    setActiveCaseId: (state, action) => {
      state.activeCaseId = action.payload
      if (action.payload !== state.activeCaseId) {
        state.messages = []
        state.currentPage = 1
        state.hasMoreMessages = true
        state.typingUsers = []
        state.onlineUsers = []
      }
    },
    
    // Messages
    addMessage: (state, action) => {
      const message = action.payload
      // Avoid duplicates
      if (!state.messages.find(m => m._id === message._id)) {
        state.messages.push(message)
        // Sort by timestamp
        state.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      }
    },
    updateMessage: (state, action) => {
      const { messageId, updates } = action.payload
      const messageIndex = state.messages.findIndex(m => m._id === messageId)
      if (messageIndex !== -1) {
        state.messages[messageIndex] = { ...state.messages[messageIndex], ...updates }
      }
    },
    removeMessage: (state, action) => {
      const { messageId, deleteFor } = action.payload
      if (deleteFor === 'everyone') {
        const messageIndex = state.messages.findIndex(m => m._id === messageId)
        if (messageIndex !== -1) {
          state.messages[messageIndex].isDeleted = true
          state.messages[messageIndex].content = 'This message was deleted'
        }
      } else {
        state.messages = state.messages.filter(m => m._id !== messageId)
      }
    },
    prependMessages: (state, action) => {
      const newMessages = action.payload
      const existingIds = new Set(state.messages.map(m => m._id))
      const uniqueNewMessages = newMessages.filter(m => !existingIds.has(m._id))
      state.messages = [...uniqueNewMessages, ...state.messages]
    },
    clearMessages: (state) => {
      state.messages = []
      state.currentPage = 1
      state.hasMoreMessages = true
    },
    
    // Typing indicators
    addTypingUser: (state, action) => {
      const { userId, userName } = action.payload
      if (!state.typingUsers.find(u => u.userId === userId)) {
        state.typingUsers.push({ userId, userName, timestamp: Date.now() })
      }
    },
    removeTypingUser: (state, action) => {
      const userId = action.payload
      state.typingUsers = state.typingUsers.filter(u => u.userId !== userId)
    },
    clearTypingUsers: (state) => {
      state.typingUsers = []
    },
    
    // Online users
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload
    },
    addOnlineUser: (state, action) => {
      const user = action.payload
      if (!state.onlineUsers.find(u => u.userId === user.userId)) {
        state.onlineUsers.push(user)
      }
    },
    removeOnlineUser: (state, action) => {
      const userId = action.payload
      state.onlineUsers = state.onlineUsers.filter(u => u.userId !== userId)
    },
    
    // Unread counts
    setUnreadCount: (state, action) => {
      const { caseId, count } = action.payload
      state.unreadCounts[caseId] = count
    },
    incrementUnreadCount: (state, action) => {
      const caseId = action.payload
      state.unreadCounts[caseId] = (state.unreadCounts[caseId] || 0) + 1
    },
    clearUnreadCount: (state, action) => {
      const caseId = action.payload
      state.unreadCounts[caseId] = 0
    },
    
    // Message composition
    setReplyingTo: (state, action) => {
      state.replyingTo = action.payload
    },
    setDraftMessage: (state, action) => {
      state.draftMessage = action.payload
    },
    clearDraft: (state) => {
      state.draftMessage = ''
      state.replyingTo = null
    },
    
    // File upload
    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload
    },
    setUploading: (state, action) => {
      state.isUploading = action.payload
      if (!action.payload) {
        state.uploadProgress = 0
      }
    },
    setUploadError: (state, action) => {
      state.uploadError = action.payload
      state.isUploading = false
      state.uploadProgress = 0
    },
    
    // Call functionality
    setCallStatus: (state, action) => {
      state.callStatus = action.payload
    },
    startCall: (state, action) => {
      const { type, participants } = action.payload
      state.isInCall = true
      state.callType = type
      state.callParticipants = participants
      state.callStatus = 'calling'
    },
    acceptCall: (state) => {
      state.callStatus = 'connected'
    },
    endCall: (state) => {
      state.isInCall = false
      state.callType = null
      state.callParticipants = []
      state.callStatus = 'idle'
    },
    
    // Search
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload
    },
    clearSearch: (state) => {
      state.searchResults = []
      state.searchQuery = ''
      state.searchLoading = false
    },
    
    // Settings
    updateChatSettings: (state, action) => {
      state.chatSettings = { ...state.chatSettings, ...action.payload }
    },
    
    // Recent chats
    addRecentChat: (state, action) => {
      const chat = action.payload
      state.recentChats = [
        chat,
        ...state.recentChats.filter(c => c.caseId !== chat.caseId)
      ].slice(0, 10) // Keep only 10 recent chats
    },
    
    // Clear errors
    clearError: (state) => {
      state.messagesError = null
      state.uploadError = null
      state.connectionError = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Case Messages
      .addCase(getCaseMessages.pending, (state) => {
        state.messagesLoading = true
        state.messagesError = null
      })
      .addCase(getCaseMessages.fulfilled, (state, action) => {
        state.messagesLoading = false
        const { messages, pagination, page, unreadCount } = action.payload
        
        if (page === 1) {
          state.messages = messages
        } else {
          // Prepend older messages
          const existingIds = new Set(state.messages.map(m => m._id))
          const uniqueMessages = messages.filter(m => !existingIds.has(m._id))
          state.messages = [...uniqueMessages, ...state.messages]
        }
        
        state.currentPage = pagination.page
        state.totalPages = pagination.pages
        state.hasMoreMessages = pagination.page < pagination.pages
        
        if (unreadCount !== undefined) {
          state.unreadCounts[action.meta.arg.caseId] = unreadCount
        }
      })
      .addCase(getCaseMessages.rejected, (state, action) => {
        state.messagesLoading = false
        state.messagesError = action.payload
      })
      
      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.messagesError = null
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        // Message will be added via socket event
        state.draftMessage = ''
        state.replyingTo = null
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.messagesError = action.payload
      })
      
      // Upload File
      .addCase(uploadChatFile.pending, (state) => {
        state.isUploading = true
        state.uploadError = null
        state.uploadProgress = 0
      })
      .addCase(uploadChatFile.fulfilled, (state, action) => {
        state.isUploading = false
        state.uploadProgress = 0
        // File message will be added via socket event
      })
      .addCase(uploadChatFile.rejected, (state, action) => {
        state.isUploading = false
        state.uploadProgress = 0
        state.uploadError = action.payload
      })
      
      // Mark Messages as Read
      .addCase(markMessagesAsRead.fulfilled, (state, action) => {
        const { caseId } = action.payload
        state.unreadCounts[caseId] = 0
        
        // Update message read status
        state.messages.forEach(message => {
          if (message.caseId === caseId) {
            message.isRead = true
            message.readAt = new Date().toISOString()
          }
        })
      })
      
      // Search Messages
      .addCase(searchMessages.pending, (state) => {
        state.searchLoading = true
      })
      .addCase(searchMessages.fulfilled, (state, action) => {
        state.searchLoading = false
        state.searchResults = action.payload.messages
      })
      .addCase(searchMessages.rejected, (state, action) => {
        state.searchLoading = false
        state.messagesError = action.payload
      })
      
      // Delete Message
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const { messageId, deleteFor } = action.payload
        if (deleteFor === 'everyone') {
          const messageIndex = state.messages.findIndex(m => m._id === messageId)
          if (messageIndex !== -1) {
            state.messages[messageIndex].isDeleted = true
            state.messages[messageIndex].content = 'This message was deleted'
          }
        } else {
          state.messages = state.messages.filter(m => m._id !== messageId)
        }
      })
      
      // Edit Message
      .addCase(editMessage.fulfilled, (state, action) => {
        const { messageId, content } = action.payload
        const messageIndex = state.messages.findIndex(m => m._id === messageId)
        if (messageIndex !== -1) {
          state.messages[messageIndex].content = content
          state.messages[messageIndex].isEdited = true
          state.messages[messageIndex].editedAt = new Date().toISOString()
        }
      })
      
      // Add Reaction
      .addCase(addReaction.fulfilled, (state, action) => {
        const { messageId, reactions } = action.payload
        const messageIndex = state.messages.findIndex(m => m._id === messageId)
        if (messageIndex !== -1) {
          state.messages[messageIndex].reactions = reactions
        }
      })
      
      // Remove Reaction
      .addCase(removeReaction.fulfilled, (state, action) => {
        const { messageId, reactions } = action.payload
        const messageIndex = state.messages.findIndex(m => m._id === messageId)
        if (messageIndex !== -1) {
          state.messages[messageIndex].reactions = reactions
        }
      })
  },
})

export const {
  setConnected,
  setConnectionError,
  setActiveCaseId,
  addMessage,
  updateMessage,
  removeMessage,
  prependMessages,
  clearMessages,
  addTypingUser,
  removeTypingUser,
  clearTypingUsers,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
  setUnreadCount,
  incrementUnreadCount,
  clearUnreadCount,
  setReplyingTo,
  setDraftMessage,
  clearDraft,
  setUploadProgress,
  setUploading,
  setUploadError,
  setCallStatus,
  startCall,
  acceptCall,
  endCall,
  setSearchQuery,
  clearSearch,
  updateChatSettings,
  addRecentChat,
  clearError,
} = chatSlice.actions

// Selectors
export const selectActiveCaseId = (state) => state.chat.activeCaseId
export const selectMessages = (state) => state.chat.messages
export const selectMessagesLoading = (state) => state.chat.messagesLoading
export const selectHasMoreMessages = (state) => state.chat.hasMoreMessages
export const selectTypingUsers = (state) => state.chat.typingUsers
export const selectOnlineUsers = (state) => state.chat.onlineUsers
export const selectUnreadCounts = (state) => state.chat.unreadCounts
export const selectUnreadCount = (caseId) => (state) => state.chat.unreadCounts[caseId] || 0
export const selectIsConnected = (state) => state.chat.isConnected
export const selectIsInCall = (state) => state.chat.isInCall
export const selectCallStatus = (state) => state.chat.callStatus
export const selectReplyingTo = (state) => state.chat.replyingTo
export const selectDraftMessage = (state) => state.chat.draftMessage
export const selectSearchResults = (state) => state.chat.searchResults
export const selectChatSettings = (state) => state.chat.chatSettings
export const selectRecentChats = (state) => state.chat.recentChats
export const selectIsUploading = (state) => state.chat.isUploading
export const selectUploadProgress = (state) => state.chat.uploadProgress

export default chatSlice.reducer

