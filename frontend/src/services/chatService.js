import api, { uploadWithProgress } from './api'

class ChatService {
  // Message operations
  async getCaseMessages(caseId, page = 1, limit = 50) {
    return await api.get(`/chat/case/${caseId}?page=${page}&limit=${limit}`)
  }

  async sendMessage(caseId, messageData) {
    return await api.post(`/chat/case/${caseId}/message`, messageData)
  }

  async editMessage(messageId, content) {
    return await api.put(`/chat/message/${messageId}`, { content })
  }

  async deleteMessage(messageId, deleteFor = 'me') {
    return await api.delete(`/chat/message/${messageId}`, { 
      data: { deleteFor } 
    })
  }

  async markMessagesAsRead(caseId) {
    return await api.put(`/chat/case/${caseId}/read`)
  }

  async searchMessages(caseId, searchTerm) {
    return await api.get(`/chat/case/${caseId}/search?q=${encodeURIComponent(searchTerm)}`)
  }

  // File operations
  async uploadFile(caseId, file, description = '', onProgress) {
    const formData = {
      file: file,
      description: description
    }

    return uploadWithProgress(`/chat/case/${caseId}/file`, formData, onProgress)
  }

  async downloadFile(fileId, filename) {
    try {
      const response = await api.get(`/chat/files/${fileId}/download`, {
        responseType: 'blob'
      })

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      return response
    } catch (error) {
      console.error('File download failed:', error)
      throw error
    }
  }

  async getFileInfo(fileId) {
    return await api.get(`/chat/files/${fileId}`)
  }

  // Reactions
  async addReaction(messageId, emoji) {
    return await api.post(`/chat/message/${messageId}/reaction`, { emoji })
  }

  async removeReaction(messageId) {
    return await api.delete(`/chat/message/${messageId}/reaction`)
  }

  // Message statistics
  async getMessageStats(caseId) {
    return await api.get(`/chat/case/${caseId}/stats`)
  }

  // Chat settings
  async getChatSettings() {
    const settings = localStorage.getItem('chatSettings')
    return settings ? JSON.parse(settings) : {
      notifications: true,
      soundEnabled: true,
      autoScroll: true,
      showTimestamps: true,
      messagePreview: true,
      theme: 'light',
      fontSize: 'medium'
    }
  }

  async updateChatSettings(settings) {
    const currentSettings = await this.getChatSettings()
    const updatedSettings = { ...currentSettings, ...settings }
    localStorage.setItem('chatSettings', JSON.stringify(updatedSettings))
    return updatedSettings
  }

  // Chat history and backup
  async exportChatHistory(caseId, format = 'json') {
    return await api.get(`/chat/case/${caseId}/export?format=${format}`, {
      responseType: 'blob'
    })
  }

  async getChatSummary(caseId) {
    return await api.get(`/chat/case/${caseId}/summary`)
  }

  // Voice messages
  async uploadVoiceMessage(caseId, audioBlob, duration, onProgress) {
    const formData = {
      file: new File([audioBlob], `voice-${Date.now()}.webm`, { type: 'audio/webm' }),
      type: 'voice',
      duration: duration
    }

    return uploadWithProgress(`/chat/case/${caseId}/file`, formData, onProgress)
  }

  // Image and media handling
  async uploadImage(caseId, imageFile, onProgress) {
    const formData = {
      file: imageFile,
      type: 'image'
    }

    return uploadWithProgress(`/chat/case/${caseId}/file`, formData, onProgress)
  }

  async compressImage(file, maxSize = 1024 * 1024) { // 1MB default
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img
        const maxDimension = 1920

        if (width > height && width > maxDimension) {
          height = (height * maxDimension) / width
          width = maxDimension
        } else if (height > maxDimension) {
          width = (width * maxDimension) / height
          height = maxDimension
        }

        canvas.width = width
        canvas.height = height

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height)
        
        canvas.toBlob(
          (blob) => {
            resolve(new File([blob], file.name, { type: file.type }))
          },
          file.type,
          0.8
        )
      }

      img.src = URL.createObjectURL(file)
    })
  }

  // Typing indicators (handled via socket, but storing state)
  typingTimeouts = new Map()

  startTyping(caseId, socketService) {
    // Clear existing timeout
    if (this.typingTimeouts.has(caseId)) {
      clearTimeout(this.typingTimeouts.get(caseId))
    }

    // Send typing start
    socketService.startTyping(caseId)

    // Set timeout to stop typing
    const timeout = setTimeout(() => {
      socketService.stopTyping(caseId)
      this.typingTimeouts.delete(caseId)
    }, 3000) // Stop after 3 seconds

    this.typingTimeouts.set(caseId, timeout)
  }

  stopTyping(caseId, socketService) {
    if (this.typingTimeouts.has(caseId)) {
      clearTimeout(this.typingTimeouts.get(caseId))
      this.typingTimeouts.delete(caseId)
    }
    socketService.stopTyping(caseId)
  }

  // Message formatting and parsing
  parseMessageContent(content, type = 'text') {
    switch (type) {
      case 'text':
        return this.formatTextMessage(content)
      case 'file':
        return this.formatFileMessage(content)
      case 'voice':
        return this.formatVoiceMessage(content)
      case 'image':
        return this.formatImageMessage(content)
      default:
        return content
    }
  }

  formatTextMessage(content) {
    // Simple text formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic
      .replace(/`(.*?)`/g, '<code>$1</code>') // Code
      .replace(/\n/g, '<br>') // Line breaks
      .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>') // Links
  }

  formatFileMessage(content) {
    return `📎 ${content}`
  }

  formatVoiceMessage(content) {
    return `🎵 Voice message`
  }

  formatImageMessage(content) {
    return `🖼️ Image: ${content}`
  }

  // Message draft management
  saveDraft(caseId, content) {
    const drafts = JSON.parse(localStorage.getItem('messageDrafts') || '{}')
    drafts[caseId] = {
      content,
      timestamp: Date.now()
    }
    localStorage.setItem('messageDrafts', JSON.stringify(drafts))
  }

  getDraft(caseId) {
    const drafts = JSON.parse(localStorage.getItem('messageDrafts') || '{}')
    return drafts[caseId]?.content || ''
  }

  clearDraft(caseId) {
    const drafts = JSON.parse(localStorage.getItem('messageDrafts') || '{}')
    delete drafts[caseId]
    localStorage.setItem('messageDrafts', JSON.stringify(drafts))
  }

  // Notification preferences
  async getNotificationSettings(caseId) {
    const settings = localStorage.getItem(`notificationSettings_${caseId}`)
    return settings ? JSON.parse(settings) : {
      enabled: true,
      sound: true,
      desktop: true,
      mobile: true
    }
  }

  async updateNotificationSettings(caseId, settings) {
    localStorage.setItem(`notificationSettings_${caseId}`, JSON.stringify(settings))
    return settings
  }

  // Chat themes and customization
  getChatThemes() {
    return [
      { id: 'light', name: 'Light', primary: '#3b82f6', background: '#ffffff' },
      { id: 'dark', name: 'Dark', primary: '#60a5fa', background: '#1f2937' },
      { id: 'blue', name: 'Blue', primary: '#1e40af', background: '#eff6ff' },
      { id: 'green', name: 'Green', primary: '#059669', background: '#ecfdf5' },
      { id: 'purple', name: 'Purple', primary: '#7c3aed', background: '#f5f3ff' }
    ]
  }

  applyTheme(themeId) {
    const themes = this.getChatThemes()
    const theme = themes.find(t => t.id === themeId)
    
    if (theme) {
      document.documentElement.style.setProperty('--chat-primary', theme.primary)
      document.documentElement.style.setProperty('--chat-background', theme.background)
      localStorage.setItem('chatTheme', themeId)
    }
  }

  // Quick replies and templates
  getQuickReplies() {
    const saved = localStorage.getItem('quickReplies')
    return saved ? JSON.parse(saved) : [
      'Thank you for your message',
      'I will review and get back to you',
      'Could you please provide more details?',
      'Let me check and update you',
      'I appreciate your patience'
    ]
  }

  saveQuickReply(reply) {
    const replies = this.getQuickReplies()
    if (!replies.includes(reply)) {
      replies.unshift(reply)
      // Keep only last 10 quick replies
      const updatedReplies = replies.slice(0, 10)
      localStorage.setItem('quickReplies', JSON.stringify(updatedReplies))
    }
  }

  // Chat shortcuts and hotkeys
  getKeyboardShortcuts() {
    return {
      'Ctrl+Enter': 'Send message',
      'Ctrl+B': 'Bold text',
      'Ctrl+I': 'Italic text',
      'Ctrl+K': 'Insert link',
      'Ctrl+/': 'Show shortcuts',
      'Escape': 'Cancel editing',
      '↑': 'Edit last message',
      'Ctrl+F': 'Search messages'
    }
  }

  // Utility functions
  generateMessageId() {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  formatFileSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  formatMessageTime(timestamp) {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    }
  }

  isValidFileType(file, allowedTypes = []) {
    if (allowedTypes.length === 0) {
      // Default allowed types
      allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain', 'audio/mpeg', 'audio/wav', 'audio/webm'
      ]
    }
    return allowedTypes.includes(file.type)
  }
}

const chatService = new ChatService()
export default chatService



