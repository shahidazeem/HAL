import React, { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { 
  FiX, 
  FiSend, 
  FiPaperclip, 
  FiSmile, 
  FiMic, 
  FiVideo,
  FiPhone,
  FiMoreVertical,
  FiDownload,
  FiImage,
  FiFile,
  FiCamera
} from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

import { 
  sendMessage, 
  uploadChatFile, 
  markMessagesAsRead,
  setActiveCaseId,
  clearMessages,
  setDraftMessage,
  selectMessages,
  selectDraftMessage,
  selectIsUploading,
  selectUploadProgress
} from '../../store/slices/chatSlice'
import { selectUser } from '../../store/slices/authSlice'
import socketService from '../../services/socketService'
import LoadingSpinner from '../ui/LoadingSpinner'
import EmojiPicker from './EmojiPicker'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'
import FilePreview from './FilePreview'

const ChatModal = ({ lawyer, caseId, onClose, onVideoCall }) => {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const messages = useSelector(selectMessages)
  const draftMessage = useSelector(selectDraftMessage)
  const isUploading = useSelector(selectIsUploading)
  const uploadProgress = useSelector(selectUploadProgress)

  const [message, setMessage] = useState(draftMessage || '')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [showFilePreview, setShowFilePreview] = useState(false)

  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const messageInputRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const recordingIntervalRef = useRef(null)

  useEffect(() => {
    // Set active case and join socket room
    if (caseId) {
      dispatch(setActiveCaseId(caseId))
      socketService.joinCase(caseId)
    }

    // Mark messages as read when modal opens
    if (caseId && messages.length > 0) {
      dispatch(markMessagesAsRead(caseId))
    }

    return () => {
      // Leave socket room when modal closes
      if (caseId) {
        socketService.leaveCase(caseId)
      }
      // Save draft message
      dispatch(setDraftMessage(message))
    }
  }, [dispatch, caseId, messages.length, message])

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async () => {
    if (!message.trim() && selectedFiles.length === 0) return

    try {
      if (selectedFiles.length > 0) {
        // Send files first
        for (const file of selectedFiles) {
          await dispatch(uploadChatFile({ 
            caseId, 
            file, 
            description: message || file.name 
          })).unwrap()
        }
        setSelectedFiles([])
        setShowFilePreview(false)
      } else {
        // Send text message
        await dispatch(sendMessage({
          caseId,
          content: message.trim(),
          type: 'text'
        })).unwrap()
      }

      setMessage('')
      messageInputRef.current?.focus()
      toast.success('Message sent')
    } catch (error) {
      toast.error('Failed to send message')
    }
  }

  const handleTyping = (value) => {
    setMessage(value)
    
    // Send typing indicator
    socketService.startTyping(caseId)
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
    
    // Stop typing after 3 seconds
    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(caseId)
    }, 3000)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    setSelectedFiles(prev => [...prev, ...files])
    setShowFilePreview(true)
  }

  const handleEmojiSelect = (emoji) => {
    setMessage(prev => prev + emoji)
    setShowEmojiPicker(false)
    messageInputRef.current?.focus()
  }

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      
      mediaRecorderRef.current = mediaRecorder
      const chunks = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const duration = recordingTime
        
        try {
          await dispatch(uploadChatFile({
            caseId,
            file: blob,
            description: `Voice message (${duration}s)`
          })).unwrap()
          toast.success('Voice message sent')
        } catch (error) {
          toast.error('Failed to send voice message')
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)

    } catch (error) {
      toast.error('Microphone access denied')
    }
  }

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
    }
  }

  const handleVideoCall = () => {
    if (onVideoCall) {
      onVideoCall()
    } else {
      toast.info('Video call feature will be available soon')
    }
  }

  const handlePhoneCall = () => {
    toast.info('Phone call feature will be available soon')
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <img
              src={lawyer.profileImage?.url || '/default-avatar.png'}
              alt={lawyer.userId?.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{lawyer.userId?.name}</h3>
              <p className="text-sm text-gray-600">
                {lawyer.isOnline ? 'Online now' : 'Last seen recently'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePhoneCall}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiPhone className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={handleVideoCall}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiVideo className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <FiMoreVertical className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-500 mb-2">Start a conversation with {lawyer.userId?.name}</div>
              <div className="text-sm text-gray-400">
                This is the beginning of your conversation
              </div>
            </div>
          ) : (
            messages.map((msg, index) => (
              <MessageBubble
                key={msg._id || index}
                message={msg}
                isOwn={msg.senderId === user._id}
                showAvatar={index === 0 || messages[index - 1]?.senderId !== msg.senderId}
              />
            ))
          )}
          
          <TypingIndicator />
          <div ref={messagesEndRef} />
        </div>

        {/* File Preview */}
        {showFilePreview && selectedFiles.length > 0 && (
          <FilePreview
            files={selectedFiles}
            onRemove={(index) => {
              setSelectedFiles(prev => prev.filter((_, i) => i !== index))
              if (selectedFiles.length === 1) {
                setShowFilePreview(false)
              }
            }}
            onClose={() => {
              setSelectedFiles([])
              setShowFilePreview(false)
            }}
          />
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="px-4 py-2 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <LoadingSpinner size="sm" />
              <div className="flex-1">
                <div className="text-sm text-gray-600">Uploading file...</div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
              <span className="text-sm text-gray-600">{uploadProgress}%</span>
            </div>
          </div>
        )}

        {/* Voice Recording Indicator */}
        {isRecording && (
          <div className="px-4 py-3 bg-red-50 border-t border-red-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-red-700 font-medium">Recording...</span>
                <span className="text-red-600">{recordingTime}s</span>
              </div>
              <button
                onClick={stopVoiceRecording}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Stop & Send
              </button>
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-end space-x-3">
            {/* File Attachment */}
            <div className="flex space-x-1">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Attach file"
              >
                <FiPaperclip className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => imageInputRef.current?.click()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Attach image"
              >
                <FiImage className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Message Input */}
            <div className="flex-1 relative">
              <textarea
                ref={messageInputRef}
                value={message}
                onChange={(e) => handleTyping(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                rows={1}
                style={{ minHeight: '40px', maxHeight: '120px' }}
              />
              
              {/* Emoji Picker */}
              <div className="absolute right-2 top-2">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <FiSmile className="w-4 h-4 text-gray-600" />
                </button>
                
                {showEmojiPicker && (
                  <div className="absolute bottom-8 right-0 z-10">
                    <EmojiPicker onSelect={handleEmojiSelect} />
                  </div>
                )}
              </div>
            </div>

            {/* Voice/Send Button */}
            <div className="flex space-x-2">
              {message.trim() || selectedFiles.length > 0 ? (
                <button
                  onClick={handleSendMessage}
                  className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  title="Send message"
                >
                  <FiSend className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                  className={`p-2 rounded-lg transition-colors ${
                    isRecording
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={isRecording ? 'Stop recording' : 'Record voice message'}
                >
                  <FiMic className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hidden File Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          accept=".pdf,.doc,.docx,.txt,.zip,.rar"
        />
        <input
          ref={imageInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          accept="image/*"
        />
      </div>
    </div>
  )
}

export default ChatModal



