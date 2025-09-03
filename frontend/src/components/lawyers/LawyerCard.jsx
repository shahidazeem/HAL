import React from 'react'
import { Link } from 'react-router-dom'
import { 
  FiStar, 
  FiMapPin, 
  FiClock, 
  FiDollarSign, 
  FiMessageCircle,
  FiPhone,
  FiVideo,
  FiHeart,
  FiShield,
  FiTrendingUp
} from 'react-icons/fi'

const LawyerCard = ({ lawyer, onChatClick, onCallClick }) => {
  const {
    _id,
    userId,
    profileImage,
    about,
    serviceTypes,
    cities,
    experienceYears,
    rating,
    fees,
    totalCases,
    completedCases,
    isApproved,
    availability,
    activeAds
  } = lawyer

  const isSponsored = activeAds && activeAds.length > 0
  const isAvailable = availability?.isAvailable !== false
  const successRate = totalCases > 0 ? ((completedCases / totalCases) * 100).toFixed(0) : 0

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${
      isSponsored ? 'ring-2 ring-yellow-400 ring-opacity-50' : ''
    }`}>
      {/* Sponsored Badge */}
      {isSponsored && (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-t-xl text-center">
          ⭐ SPONSORED
        </div>
      )}

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start space-x-4">
          <div className="relative flex-shrink-0">
            <img
              src={profileImage?.url || '/default-avatar.png'}
              alt={userId?.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            {isApproved && (
              <div className="absolute -bottom-1 -right-1 bg-green-500 p-1 rounded-full">
                <FiShield className="w-3 h-3 text-white" />
              </div>
            )}
            {isAvailable && (
              <div className="absolute top-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <Link
                to={`/lawyers/${_id}`}
                className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors truncate"
              >
                {userId?.name}
              </Link>
              <button className="text-gray-400 hover:text-red-500 transition-colors">
                <FiHeart className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex items-center mt-1">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <FiStar
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(rating?.average || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
                <span className="ml-1 text-sm text-gray-600">
                  {rating?.average?.toFixed(1) || '0.0'} ({rating?.count || 0})
                </span>
              </div>
            </div>
            
            <div className="flex items-center mt-1 text-sm text-gray-600">
              <FiMapPin className="w-4 h-4 mr-1" />
              <span className="truncate">
                {cities?.map(city => city.name).join(', ') || 'Location not specified'}
              </span>
            </div>
          </div>
        </div>

        {/* Specializations */}
        <div className="mt-4">
          <div className="flex flex-wrap gap-1">
            {serviceTypes?.slice(0, 3).map((service, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-primary-100 text-primary-800"
              >
                {service}
              </span>
            ))}
            {serviceTypes?.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                +{serviceTypes.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* About */}
        {about && (
          <p className="mt-3 text-sm text-gray-600 line-clamp-2">
            {about}
          </p>
        )}

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-lg font-bold text-blue-600">
              {experienceYears || 0}
            </div>
            <div className="text-xs text-blue-500 font-medium">Years Exp</div>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="text-lg font-bold text-green-600">
              {totalCases || 0}
            </div>
            <div className="text-xs text-green-500 font-medium">Cases</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="text-lg font-bold text-yellow-600">
              {successRate}%
            </div>
            <div className="text-xs text-yellow-500 font-medium">Success</div>
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-gray-700">
              <FiDollarSign className="w-4 h-4 mr-1 text-blue-600" />
              <span className="text-sm font-medium">Consultation Fee</span>
            </div>
            <div className="text-xl font-bold text-blue-600">
              Rs. {fees?.consultationFee || 'Contact'}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex space-x-2">
          <Link
            to={`/lawyers/${_id}`}
            className="flex-1 bg-blue-600 text-white text-center text-sm py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            View Profile
          </Link>
          <button
            onClick={() => onChatClick?.(lawyer)}
            className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            title="Start Chat"
          >
            <FiMessageCircle className="w-4 h-4" />
          </button>
          <button
            onClick={() => onCallClick?.(lawyer)}
            className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            title="Video Call"
          >
            <FiVideo className="w-4 h-4" />
          </button>
        </div>

        {/* Availability Status */}
        <div className="mt-3 flex items-center justify-between text-sm">
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-2 ${
              isAvailable ? 'bg-green-400' : 'bg-gray-400'
            }`}></div>
            <span className="text-gray-600">
              {isAvailable ? 'Available now' : 'Busy'}
            </span>
          </div>
          <span className="text-gray-500">
            Responds in ~2 hours
          </span>
        </div>
      </div>
    </div>
  )
}

export default LawyerCard



