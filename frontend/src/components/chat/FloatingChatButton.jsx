import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FaComments, FaTimes, FaBell } from 'react-icons/fa'
import { selectUser } from '../../store/slices/authSlice'

const FloatingChatButton = () => {
  const user = useSelector(selectUser)
  const [isVisible, setIsVisible] = useState(false)
  const [unreadCount, setUnreadCount] = useState(3) // Mock data

  useEffect(() => {
    // Show button after a delay
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (!user || !isVisible) return null

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Unread notifications */}
      {unreadCount > 0 && (
        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
          {unreadCount > 9 ? '9+' : unreadCount}
        </div>
      )}
      
      {/* Main chat button */}
      <Link
        to="/chat"
        className="block w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all duration-200 flex items-center justify-center hover:scale-110"
        title="Chat with your lawyer"
      >
        <FaComments className="h-6 w-6" />
      </Link>
    </div>
  )
}

export default FloatingChatButton
