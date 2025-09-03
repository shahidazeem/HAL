import React from 'react'
import { Link } from 'react-router-dom'
import { FaStar, FaMapMarkerAlt, FaBriefcase, FaClock } from 'react-icons/fa'

const LawyerListItem = ({ lawyer }) => {
  const {
    _id,
    name,
    about,
    serviceTypes = [],
    experienceYears = 0,
    rating = { average: 0, count: 0 },
    fees = {},
    cities = [],
    isAvailable = true
  } = lawyer

  const formatFee = (fee) => {
    if (!fee) return 'Contact for pricing'
    if (fee.consultationFee) {
      return `$${fee.consultationFee} consultation`
    }
    if (fee.hourlyRate) {
      return `$${fee.hourlyRate}/hour`
    }
    return 'Contact for pricing'
  }

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
      <div className="flex items-start space-x-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-indigo-600">
              {name?.charAt(0)?.toUpperCase() || 'L'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 hover:text-indigo-600">
                <Link to={`/lawyers/${_id}`}>
                  {name}
                </Link>
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                <div className="flex items-center">
                  <FaStar className="text-yellow-400 w-4 h-4" />
                  <span className="ml-1 text-sm text-gray-600">
                    {rating.average?.toFixed(1) || '0.0'} ({rating.count || 0} reviews)
                  </span>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isAvailable 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-indigo-600">
                {formatFee(fees)}
              </p>
            </div>
          </div>

          {/* About */}
          <p className="mt-2 text-sm text-gray-600 line-clamp-2">
            {about || 'No description available'}
          </p>

          {/* Specializations */}
          {serviceTypes.length > 0 && (
            <div className="mt-3">
              <div className="flex flex-wrap gap-1">
                {serviceTypes.slice(0, 3).map((service, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                  >
                    {service}
                  </span>
                ))}
                {serviceTypes.length > 3 && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    +{serviceTypes.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Details */}
          <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <FaBriefcase className="w-4 h-4 mr-1" />
              <span>{experienceYears} years experience</span>
            </div>
            {cities.length > 0 && (
              <div className="flex items-center">
                <FaMapMarkerAlt className="w-4 h-4 mr-1" />
                <span>{cities.slice(0, 2).join(', ')}</span>
                {cities.length > 2 && <span className="ml-1">+{cities.length - 2} more</span>}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center justify-between">
            <Link
              to={`/lawyers/${_id}`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              View Profile
            </Link>
            <Link
              to={`/lawyers/${_id}/contact`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LawyerListItem
