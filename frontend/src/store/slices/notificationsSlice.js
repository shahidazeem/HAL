import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import notificationsService from '../../services/notificationsService'

// Async thunks
export const getNotifications = createAsyncThunk(
  'notifications/getNotifications',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await notificationsService.getNotifications(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get notifications')
    }
  }
)

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId, { rejectWithValue }) => {
    try {
      const response = await notificationsService.markAsRead(notificationId)
      return { notificationId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark as read')
    }
  }
)

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsService.markAllAsRead()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark all as read')
    }
  }
)

export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId, { rejectWithValue }) => {
    try {
      const response = await notificationsService.deleteNotification(notificationId)
      return { notificationId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notification')
    }
  }
)

export const getNotificationSettings = createAsyncThunk(
  'notifications/getSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsService.getSettings()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get settings')
    }
  }
)

export const updateNotificationSettings = createAsyncThunk(
  'notifications/updateSettings',
  async (settings, { rejectWithValue }) => {
    try {
      const response = await notificationsService.updateSettings(settings)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update settings')
    }
  }
)

const initialState = {
  // Notifications list
  notifications: [],
  loading: false,
  error: null,
  
  // Pagination
  pagination: {
    page: 1,
    pages: 1,
    total: 0,
    limit: 20,
  },
  
  // Filters
  filters: {
    type: '',
    read: '',
    page: 1,
    limit: 20,
  },
  
  // Unread count
  unreadCount: 0,
  
  // Settings
  settings: {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    caseUpdates: true,
    hearingReminders: true,
    messageNotifications: true,
    marketingEmails: false,
  },
  settingsLoading: false,
  settingsError: null,
  
  // Real-time notifications
  realtimeNotifications: [],
  showToast: false,
  
  // UI state
  isOpen: false,
  selectedType: 'all',
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
      state.settingsError = null
    },
    
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    
    resetFilters: (state) => {
      state.filters = {
        type: '',
        read: '',
        page: 1,
        limit: 20,
      }
    },
    
    setIsOpen: (state, action) => {
      state.isOpen = action.payload
    },
    
    setSelectedType: (state, action) => {
      state.selectedType = action.payload
      state.filters.type = action.payload === 'all' ? '' : action.payload
      state.filters.page = 1
    },
    
    // Real-time notification handling
    addRealtimeNotification: (state, action) => {
      const notification = action.payload
      
      // Add to notifications list if it matches current filters
      if (state.filters.type === '' || state.filters.type === notification.type) {
        state.notifications.unshift(notification)
      }
      
      // Add to realtime notifications for toast
      state.realtimeNotifications.unshift(notification)
      state.showToast = true
      
      // Update unread count
      state.unreadCount += 1
      
      // Keep only last 5 realtime notifications
      state.realtimeNotifications = state.realtimeNotifications.slice(0, 5)
    },
    
    removeRealtimeNotification: (state, action) => {
      const notificationId = action.payload
      state.realtimeNotifications = state.realtimeNotifications.filter(
        n => n._id !== notificationId
      )
    },
    
    clearRealtimeNotifications: (state) => {
      state.realtimeNotifications = []
      state.showToast = false
    },
    
    updateUnreadCount: (state, action) => {
      state.unreadCount = action.payload
    },
    
    incrementUnreadCount: (state) => {
      state.unreadCount += 1
    },
    
    decrementUnreadCount: (state) => {
      if (state.unreadCount > 0) {
        state.unreadCount -= 1
      }
    },
    
    // Local state updates
    markNotificationAsRead: (state, action) => {
      const notificationId = action.payload
      const notification = state.notifications.find(n => n._id === notificationId)
      
      if (notification && !notification.isRead) {
        notification.isRead = true
        notification.readAt = new Date().toISOString()
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
    },
    
    removeNotification: (state, action) => {
      const notificationId = action.payload
      const notificationIndex = state.notifications.findIndex(n => n._id === notificationId)
      
      if (notificationIndex !== -1) {
        const notification = state.notifications[notificationIndex]
        if (!notification.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
        state.notifications.splice(notificationIndex, 1)
      }
    },
    
    setShowToast: (state, action) => {
      state.showToast = action.payload
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Get Notifications
      .addCase(getNotifications.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.loading = false
        const { notifications, pagination, unreadCount } = action.payload
        
        if (pagination.page === 1) {
          state.notifications = notifications
        } else {
          // Append for pagination
          state.notifications = [...state.notifications, ...notifications]
        }
        
        state.pagination = pagination
        
        if (unreadCount !== undefined) {
          state.unreadCount = unreadCount
        }
      })
      .addCase(getNotifications.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Mark as Read
      .addCase(markAsRead.fulfilled, (state, action) => {
        const { notificationId } = action.payload
        const notification = state.notifications.find(n => n._id === notificationId)
        
        if (notification && !notification.isRead) {
          notification.isRead = true
          notification.readAt = new Date().toISOString()
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })
      
      // Mark All as Read
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach(notification => {
          if (!notification.isRead) {
            notification.isRead = true
            notification.readAt = new Date().toISOString()
          }
        })
        state.unreadCount = 0
      })
      
      // Delete Notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const { notificationId } = action.payload
        const notificationIndex = state.notifications.findIndex(n => n._id === notificationId)
        
        if (notificationIndex !== -1) {
          const notification = state.notifications[notificationIndex]
          if (!notification.isRead) {
            state.unreadCount = Math.max(0, state.unreadCount - 1)
          }
          state.notifications.splice(notificationIndex, 1)
        }
      })
      
      // Get Settings
      .addCase(getNotificationSettings.pending, (state) => {
        state.settingsLoading = true
        state.settingsError = null
      })
      .addCase(getNotificationSettings.fulfilled, (state, action) => {
        state.settingsLoading = false
        state.settings = { ...state.settings, ...action.payload.settings }
      })
      .addCase(getNotificationSettings.rejected, (state, action) => {
        state.settingsLoading = false
        state.settingsError = action.payload
      })
      
      // Update Settings
      .addCase(updateNotificationSettings.pending, (state) => {
        state.settingsLoading = true
        state.settingsError = null
      })
      .addCase(updateNotificationSettings.fulfilled, (state, action) => {
        state.settingsLoading = false
        state.settings = { ...state.settings, ...action.payload.settings }
      })
      .addCase(updateNotificationSettings.rejected, (state, action) => {
        state.settingsLoading = false
        state.settingsError = action.payload
      })
  },
})

export const {
  clearError,
  updateFilters,
  resetFilters,
  setIsOpen,
  setSelectedType,
  addRealtimeNotification,
  removeRealtimeNotification,
  clearRealtimeNotifications,
  updateUnreadCount,
  incrementUnreadCount,
  decrementUnreadCount,
  markNotificationAsRead,
  removeNotification,
  setShowToast,
} = notificationsSlice.actions

// Selectors
export const selectNotifications = (state) => state.notifications.notifications
export const selectNotificationsLoading = (state) => state.notifications.loading
export const selectNotificationsError = (state) => state.notifications.error
export const selectUnreadCount = (state) => state.notifications.unreadCount
export const selectNotificationsPagination = (state) => state.notifications.pagination
export const selectNotificationFilters = (state) => state.notifications.filters
export const selectNotificationSettings = (state) => state.notifications.settings
export const selectRealtimeNotifications = (state) => state.notifications.realtimeNotifications
export const selectShowToast = (state) => state.notifications.showToast
export const selectIsNotificationsOpen = (state) => state.notifications.isOpen
export const selectSelectedType = (state) => state.notifications.selectedType

export default notificationsSlice.reducer



