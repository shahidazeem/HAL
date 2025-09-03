import React from 'react'
import { Link } from 'react-router-dom'
import { 
  FiStar, 
  FiMapPin, 
  FiBriefcase, 
  FiClock, 
  FiDollarSign,
  FiAward,
  FiCheckCircle,
  FiMessageCircle,
  FiPhone
} from 'react-icons/fi'

const LawyerHorizontalCard = ({ lawyer }) => {
  const {
    _id,
    userId,
    about,
    serviceTypes = [],
    cities = [],
    experienceYears = 0,
    fees = {},
    rating = { average: 0, count: 0 },
    isApproved = false,
    profileImage,
    totalCases = 0,
    completedCases = 0,
    successRate = 0
  } = lawyer

  const user = lawyer.user || userId
  const cityDetails = lawyer.cityDetails || cities

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'busy': return 'bg-yellow-100 text-yellow-800'
      case 'offline': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSuccessRateColor = (rate) => {
    if (rate >= 90) return 'text-green-600'
    if (rate >= 80) return 'text-yellow-600'
    if (rate >= 70) return 'text-orange-600'
    return 'text-red-600'
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        <div className="flex items-start space-x-4">
          {/* Profile Image */}
          <div className="flex-shrink-0">
            <div className="relative">
              <img
                src={profileImage?.url || '/default-lawyer-avatar.png'}
                alt={user?.name || 'Lawyer'}
                className="w-20 h-20 rounded-lg object-cover border-2 border-gray-200"
                onError={(e) => {
                  e.target.src = '/default-lawyer-avatar.png'
                }}
              />
              {isApproved && (
                <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full p-1">
                  <FiCheckCircle className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {/* Header */}
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {user?.name || 'Lawyer Name'}
                  </h3>
                  {isApproved && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      <FiCheckCircle className="w-3 h-3 mr-1" />
                      Verified
                    </span>
                  )}
                </div>

                {/* Rating and Experience */}
                <div className="flex items-center space-x-4 mb-3">
                  <div className="flex items-center space-x-1">
                    <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-900">
                      {rating.average.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-500">
                      ({rating.count} reviews)
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-gray-600">
                    <FiAward className="w-4 h-4" />
                    <span>{experienceYears} years experience</span>
                  </div>
                </div>

                {/* Specializations */}
                <div className="flex items-center space-x-2 mb-3">
                  <FiBriefcase className="w-4 h-4 text-gray-400" />
                  <div className="flex flex-wrap gap-1">
                    {serviceTypes.slice(0, 3).map((service, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {service}
                      </span>
                    ))}
                    {serviceTypes.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{serviceTypes.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center space-x-2 mb-3">
                  <FiMapPin className="w-4 h-4 text-gray-400" />
                  <div className="flex flex-wrap gap-1">
                    {cityDetails.slice(0, 2).map((city, index) => (
                      <span
                        key={index}
                        className="text-sm text-gray-600"
                      >
                        {city.name || city}
                        {index < Math.min(cityDetails.length, 2) - 1 && ', '}
                      </span>
                    ))}
                    {cityDetails.length > 2 && (
                      <span className="text-sm text-gray-500">
                        +{cityDetails.length - 2} more cities
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center space-x-6 mb-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">{totalCases}</div>
                    <div className="text-xs text-gray-500">Total Cases</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getSuccessRateColor(successRate)}`}>
                      {successRate}%
                    </div>
                    <div className="text-xs text-gray-500">Success Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">
                      Rs. {fees.consultationFee?.toLocaleString() || '0'}
                    </div>
                    <div className="text-xs text-gray-500">Consultation Fee</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex-shrink-0 flex flex-col space-y-2">
                <Link
                  to={`/lawyers/${_id}`}
                  className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  <FiMessageCircle className="w-4 h-4 mr-2" />
                  View Profile
                </Link>
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                  <FiPhone className="w-4 h-4 mr-2" />
                  Contact
                </button>
              </div>
            </div>

            {/* About */}
            {about && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 line-clamp-2">
                  {about}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LawyerHorizontalCard
