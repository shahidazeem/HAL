import io from 'socket.io-client'

class SocketService {
  constructor() {
    this.socket = null
    this.isConnected = false
    this.messageHandlers = new Map()
    this.typingHandlers = new Map()
    this.callHandlers = new Map()
    this.connectionHandlers = new Map()
  }

  connect(token = null) {
    if (this.socket && this.isConnected) {
      return
    }

    const options = {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    }

    if (token) {
      options.auth = { token }
    }

    this.socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', options)

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id)
      this.isConnected = true
      this.notifyConnectionHandlers('connected')
    })

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason)
      this.isConnected = false
      this.notifyConnectionHandlers('disconnected', reason)
    })

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
      this.notifyConnectionHandlers('error', error)
    })

    // Message events
    this.socket.on('message', (data) => {
      this.notifyMessageHandlers('message', data)
    })

    this.socket.on('message_sent', (data) => {
      this.notifyMessageHandlers('message_sent', data)
    })

    this.socket.on('message_delivered', (data) => {
      this.notifyMessageHandlers('message_delivered', data)
    })

    this.socket.on('message_read', (data) => {
      this.notifyMessageHandlers('message_read', data)
    })

    // Typing events
    this.socket.on('typing_start', (data) => {
      this.notifyTypingHandlers('typing_start', data)
    })

    this.socket.on('typing_stop', (data) => {
      this.notifyTypingHandlers('typing_stop', data)
    })

    // Call events
    this.socket.on('call_incoming', (data) => {
      this.notifyCallHandlers('call_incoming', data)
    })

    this.socket.on('call_accepted', (data) => {
      this.notifyCallHandlers('call_accepted', data)
    })

    this.socket.on('call_rejected', (data) => {
      this.notifyCallHandlers('call_rejected', data)
    })

    this.socket.on('call_ended', (data) => {
      this.notifyCallHandlers('call_ended', data)
    })

    this.socket.on('call_offer', (data) => {
      this.notifyCallHandlers('call_offer', data)
    })

    this.socket.on('call_answer', (data) => {
      this.notifyCallHandlers('call_answer', data)
    })

    this.socket.on('ice_candidate', (data) => {
      this.notifyCallHandlers('ice_candidate', data)
    })

    // User events
    this.socket.on('user_online', (data) => {
      this.notifyConnectionHandlers('user_online', data)
    })

    this.socket.on('user_offline', (data) => {
      this.notifyConnectionHandlers('user_offline', data)
    })

    // File events
    this.socket.on('file_upload_progress', (data) => {
      this.notifyMessageHandlers('file_upload_progress', data)
    })

    this.socket.on('file_upload_complete', (data) => {
      this.notifyMessageHandlers('file_upload_complete', data)
    })
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  isSocketConnected() {
    return this.socket && this.isConnected
  }

  // Message methods
  sendMessage(chatId, message, type = 'text') {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    const messageData = {
      chatId,
      content: message,
      type,
      timestamp: new Date().toISOString()
    }

    this.socket.emit('send_message', messageData)
    return messageData
  }

  sendFile(chatId, file) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('chatId', chatId)

    // For now, we'll simulate file upload
    // In a real implementation, you'd upload to a file server first
    const fileData = {
      chatId,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      timestamp: new Date().toISOString()
    }

    this.socket.emit('send_file', fileData)
    return fileData
  }

  markMessageAsRead(messageId) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('mark_message_read', { messageId })
  }

  // Typing methods
  startTyping(chatId) {
    if (!this.isSocketConnected()) {
      return
    }

    this.socket.emit('typing_start', { chatId })
  }

  stopTyping(chatId) {
    if (!this.isSocketConnected()) {
      return
    }

    this.socket.emit('typing_stop', { chatId })
  }

  // Call methods
  initiateCall(chatId, isVideo = false) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    const callData = {
      chatId,
      type: isVideo ? 'video' : 'audio',
      timestamp: new Date().toISOString()
    }

    this.socket.emit('initiate_call', callData)
    return callData
  }

  acceptCall(callId) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('accept_call', { callId })
  }

  rejectCall(callId, reason = '') {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('reject_call', { callId, reason })
  }

  endCall(callId) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('end_call', { callId })
  }

  sendCallOffer(callId, offer) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('call_offer', { callId, offer })
  }

  sendCallAnswer(callId, answer) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('call_answer', { callId, answer })
  }

  sendIceCandidate(callId, candidate) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit('ice_candidate', { callId, candidate })
  }

  // Event handlers
  onMessage(event, handler) {
    if (!this.messageHandlers.has(event)) {
      this.messageHandlers.set(event, [])
    }
    this.messageHandlers.get(event).push(handler)
  }

  offMessage(event, handler) {
    if (this.messageHandlers.has(event)) {
      const handlers = this.messageHandlers.get(event)
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  onTyping(event, handler) {
    if (!this.typingHandlers.has(event)) {
      this.typingHandlers.set(event, [])
    }
    this.typingHandlers.get(event).push(handler)
  }

  offTyping(event, handler) {
    if (this.typingHandlers.has(event)) {
      const handlers = this.typingHandlers.get(event)
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  onCall(event, handler) {
    if (!this.callHandlers.has(event)) {
      this.callHandlers.set(event, [])
    }
    this.callHandlers.get(event).push(handler)
  }

  offCall(event, handler) {
    if (this.callHandlers.has(event)) {
      const handlers = this.callHandlers.get(event)
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  onConnection(event, handler) {
    if (!this.connectionHandlers.has(event)) {
      this.connectionHandlers.set(event, [])
    }
    this.connectionHandlers.get(event).push(handler)
  }

  offConnection(event, handler) {
    if (this.connectionHandlers.has(event)) {
      const handlers = this.connectionHandlers.get(event)
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  // Notify handlers
  notifyMessageHandlers(event, data) {
    if (this.messageHandlers.has(event)) {
      this.messageHandlers.get(event).forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error('Error in message handler:', error)
        }
      })
    }
  }

  notifyTypingHandlers(event, data) {
    if (this.typingHandlers.has(event)) {
      this.typingHandlers.get(event).forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error('Error in typing handler:', error)
        }
      })
    }
  }

  notifyCallHandlers(event, data) {
    if (this.callHandlers.has(event)) {
      this.callHandlers.get(event).forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error('Error in call handler:', error)
        }
      })
    }
  }

  notifyConnectionHandlers(event, data) {
    if (this.connectionHandlers.has(event)) {
      this.connectionHandlers.get(event).forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error('Error in connection handler:', error)
        }
      })
    }
  }

  // Utility methods
  getSocketId() {
    return this.socket ? this.socket.id : null
  }

  emit(event, data) {
    if (!this.isSocketConnected()) {
      throw new Error('Socket not connected')
    }

    this.socket.emit(event, data)
  }

  // Cleanup
  cleanup() {
    this.messageHandlers.clear()
    this.typingHandlers.clear()
    this.callHandlers.clear()
    this.connectionHandlers.clear()
    this.disconnect()
  }
}

// Create singleton instance
const socketService = new SocketService()

export default socketService



