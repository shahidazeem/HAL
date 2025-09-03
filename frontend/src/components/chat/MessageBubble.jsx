import React from 'react'
import { format } from 'date-fns'
import { FiDownload, FiFile, FiImage, FiMic, FiPlay } from 'react-icons/fi'

const MessageBubble = ({ message, isOwn, showAvatar }) => {
  const formatTime = (timestamp) => {
    return format(new Date(timestamp), 'HH:mm')
  }

  const renderMessageContent = () => {
    switch (message.type) {
      case 'text':
        return (
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
        )
      
      case 'file':
        return (
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border">
            <div className="flex-shrink-0">
              {message.fileType?.startsWith('image/') ? (
                <FiImage className="w-8 h-8 text-blue-600" />
              ) : (
                <FiFile className="w-8 h-8 text-gray-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {message.fileName || 'Attachment'}
              </p>
              <p className="text-xs text-gray-500">
                {message.fileSize ? `${(message.fileSize / 1024).toFixed(1)} KB` : 'File'}
              </p>
            </div>
            <button className="flex-shrink-0 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <FiDownload className="w-4 h-4" />
            </button>
          </div>
        )
      
      case 'image':
        return (
          <div className="relative">
            <img
              src={message.fileUrl || message.content}
              alt="Shared image"
              className="max-w-xs rounded-lg cursor-pointer"
              onClick={() => window.open(message.fileUrl || message.content, '_blank')}
            />
            {message.content && message.content !== message.fileUrl && (
              <div className="mt-2 text-sm">
                {message.content}
              </div>
            )}
          </div>
        )
      
      case 'voice':
        return (
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border min-w-[200px]">
            <button className="flex-shrink-0 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors">
              <FiPlay className="w-4 h-4" />
            </button>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <FiMic className="w-4 h-4 text-gray-600" />
                <div className="flex-1 bg-gray-300 rounded-full h-1">
                  <div className="bg-blue-600 h-1 rounded-full w-0"></div>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Voice message • {message.duration || '0:30'}
              </p>
            </div>
          </div>
        )
      
      default:
        return (
          <div className="text-gray-500 italic">
            Unsupported message type
          </div>
        )
    }
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex ${isOwn ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 max-w-xs lg:max-w-md`}>
        {/* Avatar */}
        {showAvatar && !isOwn && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium text-gray-600">
            {message.senderName?.charAt(0) || 'U'}
          </div>
        )}
        
        {/* Message Bubble */}
        <div className={`relative ${showAvatar && !isOwn ? 'ml-2' : showAvatar && isOwn ? 'mr-2' : ''}`}>
          <div
            className={`px-4 py-2 rounded-2xl ${
              isOwn
                ? 'bg-blue-600 text-white rounded-br-md'
                : 'bg-gray-100 text-gray-900 rounded-bl-md'
            }`}
          >
            {renderMessageContent()}
          </div>
          
          {/* Timestamp */}
          <div className={`mt-1 text-xs text-gray-500 ${isOwn ? 'text-right' : 'text-left'}`}>
            {formatTime(message.createdAt || new Date())}
            {isOwn && (
              <span className="ml-1">
                {message.status === 'sent' && '✓'}
                {message.status === 'delivered' && '✓✓'}
                {message.status === 'read' && <span className="text-blue-500">✓✓</span>}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageBubble




