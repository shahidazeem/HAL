import api from './api'

class NotificationsService {
  // Get notifications for current user
  async getNotifications(params = {}) {
    const queryParams = new URLSearchParams()
    
    Object.keys(params).forEach(key => {
      const value = params[key]
      if (value !== null && value !== undefined && value !== '') {
        queryParams.append(key, value)
      }
    })

    return await api.get(`/notifications?${queryParams.toString()}`)
  }

  // Get unread notifications count
  async getUnreadCount() {
    return await api.get('/notifications/unread-count')
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    return await api.put(`/notifications/${notificationId}/read`)
  }

  // Mark all notifications as read
  async markAllAsRead() {
    return await api.put('/notifications/mark-all-read')
  }

  // Delete notification
  async deleteNotification(notificationId) {
    return await api.delete(`/notifications/${notificationId}`)
  }

  // Delete all notifications
  async deleteAllNotifications() {
    return await api.delete('/notifications/delete-all')
  }

  // Get notification settings
  async getSettings() {
    return await api.get('/notifications/settings')
  }

  // Update notification settings
  async updateSettings(settings) {
    return await api.put('/notifications/settings', settings)
  }

  // Test notification
  async testNotification(type) {
    return await api.post('/notifications/test', { type })
  }

  // Create custom notification
  async createNotification(notificationData) {
    return await api.post('/notifications', notificationData)
  }

  // Schedule notification
  async scheduleNotification(notificationData) {
    return await api.post('/notifications/schedule', notificationData)
  }

  // Cancel scheduled notification
  async cancelScheduled(notificationId) {
    return await api.delete(`/notifications/scheduled/${notificationId}`)
  }

  // Get scheduled notifications
  async getScheduled() {
    return await api.get('/notifications/scheduled')
  }

  // Subscribe to push notifications
  async subscribeToPush(subscription) {
    return await api.post('/notifications/push/subscribe', subscription)
  }

  // Unsubscribe from push notifications
  async unsubscribeFromPush() {
    return await api.post('/notifications/push/unsubscribe')
  }

  // Get notification templates
  async getTemplates() {
    return await api.get('/notifications/templates')
  }

  // Create notification template
  async createTemplate(templateData) {
    return await api.post('/notifications/templates', templateData)
  }

  // Update notification template
  async updateTemplate(templateId, templateData) {
    return await api.put(`/notifications/templates/${templateId}`, templateData)
  }

  // Delete notification template
  async deleteTemplate(templateId) {
    return await api.delete(`/notifications/templates/${templateId}`)
  }

  // Get notification statistics
  async getStats(dateRange = {}) {
    const params = new URLSearchParams(dateRange)
    return await api.get(`/notifications/stats?${params.toString()}`)
  }

  // Export notifications
  async exportNotifications(params = {}) {
    const queryParams = new URLSearchParams(params)
    return await api.get(`/notifications/export?${queryParams.toString()}`, {
      responseType: 'blob'
    })
  }

  // Bulk operations
  async bulkMarkAsRead(notificationIds) {
    return await api.put('/notifications/bulk/mark-read', { notificationIds })
  }

  async bulkDelete(notificationIds) {
    return await api.delete('/notifications/bulk/delete', { 
      data: { notificationIds } 
    })
  }

  // Snooze notification
  async snoozeNotification(notificationId, snoozeUntil) {
    return await api.put(`/notifications/${notificationId}/snooze`, { snoozeUntil })
  }

  // Unsnooze notification
  async unsnoozeNotification(notificationId) {
    return await api.put(`/notifications/${notificationId}/unsnooze`)
  }

  // Pin notification
  async pinNotification(notificationId) {
    return await api.put(`/notifications/${notificationId}/pin`)
  }

  // Unpin notification
  async unpinNotification(notificationId) {
    return await api.put(`/notifications/${notificationId}/unpin`)
  }

  // Archive notification
  async archiveNotification(notificationId) {
    return await api.put(`/notifications/${notificationId}/archive`)
  }

  // Unarchive notification
  async unarchiveNotification(notificationId) {
    return await api.put(`/notifications/${notificationId}/unarchive`)
  }

  // Get archived notifications
  async getArchived(params = {}) {
    const queryParams = new URLSearchParams(params)
    return await api.get(`/notifications/archived?${queryParams.toString()}`)
  }

  // Real-time notification preferences
  async updateRealtimeSettings(settings) {
    return await api.put('/notifications/realtime/settings', settings)
  }

  async getRealtimeSettings() {
    return await api.get('/notifications/realtime/settings')
  }

  // Notification channels
  async getChannels() {
    return await api.get('/notifications/channels')
  }

  async updateChannelSettings(channelId, settings) {
    return await api.put(`/notifications/channels/${channelId}`, settings)
  }

  // Notification rules
  async getRules() {
    return await api.get('/notifications/rules')
  }

  async createRule(ruleData) {
    return await api.post('/notifications/rules', ruleData)
  }

  async updateRule(ruleId, ruleData) {
    return await api.put(`/notifications/rules/${ruleId}`, ruleData)
  }

  async deleteRule(ruleId) {
    return await api.delete(`/notifications/rules/${ruleId}`)
  }

  // Notification categories
  async getCategories() {
    return await api.get('/notifications/categories')
  }

  async updateCategorySettings(categoryId, settings) {
    return await api.put(`/notifications/categories/${categoryId}`, settings)
  }

  // Do not disturb
  async setDoNotDisturb(settings) {
    return await api.put('/notifications/do-not-disturb', settings)
  }

  async getDoNotDisturbSettings() {
    return await api.get('/notifications/do-not-disturb')
  }

  // Notification digest
  async getDigestSettings() {
    return await api.get('/notifications/digest/settings')
  }

  async updateDigestSettings(settings) {
    return await api.put('/notifications/digest/settings', settings)
  }

  async getDigest(date) {
    return await api.get(`/notifications/digest?date=${date}`)
  }

  // Mobile app notifications
  async registerDevice(deviceData) {
    return await api.post('/notifications/devices', deviceData)
  }

  async unregisterDevice(deviceId) {
    return await api.delete(`/notifications/devices/${deviceId}`)
  }

  async getDevices() {
    return await api.get('/notifications/devices')
  }

  // Notification history
  async getHistory(params = {}) {
    const queryParams = new URLSearchParams(params)
    return await api.get(`/notifications/history?${queryParams.toString()}`)
  }

  // Notification insights
  async getInsights(dateRange = {}) {
    const params = new URLSearchParams(dateRange)
    return await api.get(`/notifications/insights?${params.toString()}`)
  }

  // Emergency notifications
  async sendEmergencyNotification(emergencyData) {
    return await api.post('/notifications/emergency', emergencyData)
  }

  // Notification feedback
  async submitFeedback(notificationId, feedback) {
    return await api.post(`/notifications/${notificationId}/feedback`, feedback)
  }

  // Local storage helpers
  getCachedNotifications() {
    const cached = localStorage.getItem('notifications_cache')
    return cached ? JSON.parse(cached) : []
  }

  setCachedNotifications(notifications) {
    localStorage.setItem('notifications_cache', JSON.stringify(notifications))
  }

  clearCachedNotifications() {
    localStorage.removeItem('notifications_cache')
  }

  // Browser notification API helpers
  async requestPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      return permission === 'granted'
    }
    return false
  }

  showBrowserNotification(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
      return new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      })
    }
    return null
  }

  // Service Worker notifications
  async showServiceWorkerNotification(title, options = {}) {
    if ('serviceWorker' in navigator && 'showNotification' in ServiceWorkerRegistration.prototype) {
      const registration = await navigator.serviceWorker.ready
      return await registration.showNotification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      })
    }
    return null
  }
}

const notificationsService = new NotificationsService()
export default notificationsService



