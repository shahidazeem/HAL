import React from 'react'
import { useSelector } from 'react-redux'

const TypingIndicator = () => {
  // This would typically come from the chat slice
  const typingUsers = useSelector(state => state.chat?.typingUsers || [])

  if (typingUsers.length === 0) {
    return null
  }

  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium text-gray-600">
          {typingUsers[0]?.charAt(0) || 'U'}
        </div>
        
        {/* Typing Bubble */}
        <div className="bg-gray-100 px-4 py-2 rounded-2xl rounded-bl-md">
          <div className="flex items-center space-x-1">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TypingIndicator




