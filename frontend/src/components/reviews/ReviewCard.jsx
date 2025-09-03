import React from 'react'
import { FiStar, FiThumbsUp, FiThumbsDown, FiFlag } from 'react-icons/fi'
import { format } from 'date-fns'

const ReviewCard = ({ review, detailed = false }) => {
  if (!review) {
    return null
  }

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <FiStar
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300'
        }`}
      />
    ))
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {review.clientName?.charAt(0) || review.client?.fullName?.charAt(0) || 'U'}
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            {/* Name and Rating */}
            <div className="flex items-center space-x-2">
              <h4 className="text-sm font-medium text-gray-900">
                {review.clientName || review.client?.fullName || 'Anonymous'}
              </h4>
              <div className="flex items-center">
                {renderStars(review.rating || 0)}
              </div>
            </div>

            {/* Date */}
            <p className="text-xs text-gray-500 mt-1">
              {review.createdAt ? format(new Date(review.createdAt), 'MMM dd, yyyy') : 'Recent'}
            </p>

            {/* Review Text */}
            <p className="text-sm text-gray-700 mt-2 leading-relaxed">
              {detailed ? review.comment : `${review.comment?.substring(0, 150)}...`}
            </p>

            {/* Case Type (if available) */}
            {review.caseType && (
              <div className="mt-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {review.caseType}
                </span>
              </div>
            )}

            {detailed && (
              <div className="mt-4 flex items-center justify-between">
                {/* Helpful buttons */}
                <div className="flex items-center space-x-4">
                  <button className="flex items-center space-x-1 text-gray-500 hover:text-gray-700">
                    <FiThumbsUp className="w-4 h-4" />
                    <span className="text-xs">Helpful ({review.helpfulCount || 0})</span>
                  </button>
                  <button className="flex items-center space-x-1 text-gray-500 hover:text-gray-700">
                    <FiThumbsDown className="w-4 h-4" />
                    <span className="text-xs">Not helpful</span>
                  </button>
                </div>

                {/* Report button */}
                <button className="flex items-center space-x-1 text-gray-400 hover:text-gray-600">
                  <FiFlag className="w-4 h-4" />
                  <span className="text-xs">Report</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Rating Score */}
        <div className="flex-shrink-0">
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900">
              {review.rating?.toFixed(1) || '0.0'}
            </div>
            <div className="text-xs text-gray-500">out of 5</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReviewCard




