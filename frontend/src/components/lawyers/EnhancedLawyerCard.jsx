import React, { useState } from 'react'
import { 
  FaUserTie, 
  FaStar, 
  FaMapMarkerAlt, 
  FaClock, 
  FaPhone, 
  FaEnvelope,
  FaBookmark,
  // FaBookmarkO,
  FaGraduationCap,
  FaAward,
  FaGlobe,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaHeart,
  // FaHeartO
} from 'react-icons/fa'

const EnhancedLawyerCard = ({ 
  lawyer, 
  onContact, 
  onBook, 
  onSave, 
  onView, 
  isSaved = false,
  isFavorite = false,
  onToggleFavorite
}) => {
  const [isHovered, setIsHovered] = useState(false)

  const getRatingStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="h-3 w-3 text-yellow-400" />)
    }
    
    if (hasHalfStar) {
      stars.push(<FaStar key="half" className="h-3 w-3 text-yellow-400" style={{ clipPath: 'inset(0 50% 0 0)' }} />)
    }
    
    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaStar key={`empty-${i}`} className="h-3 w-3 text-gray-300" />)
    }
    
    return stars
  }

  const getAvailabilityBadge = (available) => {
    if (available) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <FaCheckCircle className="h-3 w-3 mr-1" />
          Available
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <FaTimesCircle className="h-3 w-3 mr-1" />
        Busy
      </span>
    )
  }

  const getExperienceBadge = (experience) => {
    if (experience >= 15) {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">Expert</span>
    } else if (experience >= 10) {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Senior</span>
    } else if (experience >= 5) {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Mid-level</span>
    } else {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Junior</span>
    }
  }

  return (
    <div 
      className={`relative bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 ${
        isHovered ? 'shadow-lg transform -translate-y-1' : 'hover:shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header with image and badges */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-16 h-16 bg-blue-200 rounded-full"></div>
          <div className="absolute bottom-4 left-4 w-12 h-12 bg-indigo-200 rounded-full"></div>
        </div>
        
        {/* Profile Image */}
        <div className="absolute top-4 left-4 w-20 h-20 bg-white rounded-full shadow-md flex items-center justify-center">
          {lawyer.profileImage ? (
            <img 
              src={lawyer.profileImage} 
              alt={lawyer.name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <FaUserTie className="h-10 w-10 text-gray-400" />
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex space-x-2">
          <button
            onClick={() => onToggleFavorite && onToggleFavorite(lawyer.id)}
            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
          >
            {isFavorite ? (
              <FaHeart className="h-4 w-4 text-red-500" />
            ) : (
              <FaHeart className="h-4 w-4 text-red-500" />
              // <FaHeartO className="h-4 w-4 text-gray-400 hover:text-red-500" />
            )}
          </button>
          <button
            onClick={() => onSave && onSave(lawyer.id)}
            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
          >
            {isSaved ? (
              <FaBookmark className="h-4 w-4 text-blue-500" />
            ) : (
              <FaBookmark className="h-4 w-4 text-blue-500" />
              // <FaBookmarkO className="h-4 w-4 text-gray-400 hover:text-blue-500" />
            )}
          </button>
        </div>

        {/* Availability Badge */}
        <div className="absolute bottom-4 left-4">
          {getAvailabilityBadge(lawyer.available)}
        </div>

        {/* Experience Badge */}
        <div className="absolute bottom-4 right-4">
          {getExperienceBadge(lawyer.experience)}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Name and Specialization */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{lawyer.name}</h3>
          <p className="text-sm text-gray-600 flex items-center">
            <FaGraduationCap className="h-3 w-3 mr-1" />
            {lawyer.specialization}
          </p>
        </div>

        {/* Rating and Reviews */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              {getRatingStars(lawyer.rating)}
            </div>
            <span className="text-sm font-medium text-gray-900">{lawyer.rating}</span>
            <span className="text-sm text-gray-500">({lawyer.reviewCount || 0} reviews)</span>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">${lawyer.hourlyRate}</p>
            <p className="text-xs text-gray-500">per hour</p>
          </div>
        </div>

        {/* Location and Experience */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <FaMapMarkerAlt className="h-3 w-3 mr-2 text-gray-400" />
            {lawyer.city}, {lawyer.state}
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <FaClock className="h-3 w-3 mr-2 text-gray-400" />
            {lawyer.experience} years experience
          </div>
          {lawyer.languages && lawyer.languages.length > 0 && (
            <div className="flex items-center text-sm text-gray-600">
              <FaGlobe className="h-3 w-3 mr-2 text-gray-400" />
              {lawyer.languages.slice(0, 2).join(', ')}
              {lawyer.languages.length > 2 && ` +${lawyer.languages.length - 2} more`}
            </div>
          )}
        </div>

        {/* Certifications */}
        {lawyer.certifications && lawyer.certifications.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {lawyer.certifications.slice(0, 3).map((cert, index) => (
                <span 
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700"
                >
                  <FaAward className="h-3 w-3 mr-1" />
                  {cert}
                </span>
              ))}
              {lawyer.certifications.length > 3 && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600">
                  +{lawyer.certifications.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{lawyer.casesCompleted || 0}</p>
            <p className="text-xs text-gray-500">Cases Won</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{lawyer.successRate || 0}%</p>
            <p className="text-xs text-gray-500">Success Rate</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{lawyer.responseTime || '< 2h'}</p>
            <p className="text-xs text-gray-500">Response Time</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => onView && onView(lawyer)}
            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
          >
            <FaEye className="h-4 w-4" />
            <span>View Profile</span>
          </button>
          <button
            onClick={() => onContact && onContact(lawyer)}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
          >
            <FaPhone className="h-4 w-4" />
            <span>Contact</span>
          </button>
          <button
            onClick={() => onBook && onBook(lawyer)}
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
          >
            <FaCalendarAlt className="h-4 w-4" />
            <span>Book</span>
          </button>
        </div>
      </div>

      {/* Hover Overlay */}
      {isHovered && (
        <div className="absolute inset-0 bg-blue-600 bg-opacity-10 pointer-events-none rounded-xl"></div>
      )}
    </div>
  )
}

export default EnhancedLawyerCard
