import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { 
  FiStar, 
  FiMapPin, 
  FiPhone, 
  FiMail, 
  FiMessageCircle, 
  FiVideo, 
  FiCalendar,
  FiAward,
  FiBookOpen,
  FiUsers,
  FiClock,
  FiDollarSign,
  FiThumbsUp,
  FiShare2,
  FiHeart,
  FiShield,
  FiTrendingUp,
  FiFileText,
  FiCheck,
  FiX,
  FiChevronRight
} from 'react-icons/fi'
import toast from 'react-hot-toast'

import { getLawyerById } from '../../store/slices/lawyersSlice'
import { selectCurrentLawyer, selectCurrentLawyerLoading } from '../../store/slices/lawyersSlice'
import { selectUser, selectIsAuthenticated } from '../../store/slices/authSlice'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const EnhancedLawyerProfilePage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const lawyer = useSelector(selectCurrentLawyer)
  const loading = useSelector(selectCurrentLawyerLoading)
  const user = useSelector(selectUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const [activeTab, setActiveTab] = useState('overview')
  const [isFavorite, setIsFavorite] = useState(false)
  const [showFullBio, setShowFullBio] = useState(false)

  useEffect(() => {
    console.log('EnhancedLawyerProfilePage - Lawyer ID:', id)
    if (id) {
      dispatch(getLawyerById(id))
    }
  }, [dispatch, id])

  const handleStartChat = () => {
    if (!isAuthenticated) {
      toast.error('Please login to start a chat')
      navigate('/login')
      return
    }
    toast.success('Chat feature coming soon!')
  }

  const handleVideoCall = () => {
    if (!isAuthenticated) {
      toast.error('Please login to start a video call')
      navigate('/login')
      return
    }
    toast.success('Video call feature coming soon!')
  }

  const handleBookConsultation = () => {
    if (!isAuthenticated) {
      toast.error('Please login to book a consultation')
      navigate('/login')
      return
    }
    toast.success('Booking feature coming soon!')
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard!')
  }

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite)
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites')
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Lawyer Not Found</h2>
          <p className="text-gray-600 mb-6">The lawyer you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => navigate('/lawyers')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Browse Lawyers
          </button>
        </div>
      </div>
    )
  }

  const {
    _id,
    userId,
    profileImage,
    about,
    serviceTypes = [],
    cities = [],
    experienceYears,
    rating,
    fees,
    totalCases,
    completedCases,
    isApproved,
    availability,
    activeAds,
    education = [],
    certifications = [],
    languages = [],
    specializations = []
  } = lawyer

  const isSponsored = activeAds && activeAds.length > 0
  const isAvailable = availability?.isAvailable !== false
  const successRate = totalCases > 0 ? ((completedCases / totalCases) * 100).toFixed(0) : 0
  const averageRating = rating?.average || 0
  const reviewCount = rating?.count || 0

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <button onClick={() => navigate('/lawyers')} className="hover:text-blue-600">
              Lawyers
            </button>
            <FiChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">{userId?.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Main Image */}
              <div className="relative aspect-square">
                <img
                  src={profileImage?.url || '/default-avatar.png'}
                  alt={userId?.name}
                  className="w-full h-full object-cover"
                />
                {isSponsored && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    ⭐ SPONSORED
                  </div>
                )}
                {isApproved && (
                  <div className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full">
                    <FiShield className="w-4 h-4" />
                  </div>
                )}
                {isAvailable && (
                  <div className="absolute bottom-4 right-4 bg-green-400 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Available
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <button
                    onClick={handleToggleFavorite}
                    className={`flex-1 flex items-center justify-center px-4 py-2 rounded-lg border ${
                      isFavorite 
                        ? 'bg-red-50 border-red-200 text-red-600' 
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <FiHeart className={`w-4 h-4 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
                    {isFavorite ? 'Favorited' : 'Favorite'}
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex-1 flex items-center justify-center px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100"
                  >
                    <FiShare2 className="w-4 h-4 mr-2" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{userId?.name}</h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <div className="flex items-center">
                      <FiMapPin className="w-4 h-4 mr-1" />
                      <span>{cities.map(city => city.name).join(', ')}</span>
                    </div>
                    <div className="flex items-center">
                      <FiClock className="w-4 h-4 mr-1" />
                      <span>{experienceYears} years experience</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      Rs. {fees?.consultationFee || 'Contact'}
                    </div>
                    <div className="text-sm text-gray-600">Consultation Fee</div>
                  </div>
                </div>
              </div>

              {/* Rating and Stats */}
              <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(averageRating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-sm text-gray-600">
                      {averageRating.toFixed(1)} ({reviewCount} reviews)
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{successRate}%</div>
                    <div className="text-sm text-gray-600">Success Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{totalCases}</div>
                    <div className="text-sm text-gray-600">Total Cases</div>
                  </div>
                </div>
              </div>

              {/* Service Types */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Practice Areas</h3>
                <div className="flex flex-wrap gap-2">
                  {serviceTypes.map((service, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>

              {/* About */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">About</h3>
                <div className="text-gray-700 leading-relaxed">
                  {showFullBio ? about : `${about?.substring(0, 300)}...`}
                  {about && about.length > 300 && (
                    <button
                      onClick={() => setShowFullBio(!showFullBio)}
                      className="ml-2 text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {showFullBio ? 'Show less' : 'Read more'}
                    </button>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  onClick={handleBookConsultation}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  <FiCalendar className="w-5 h-5 mr-2 inline" />
                  Book Consultation
                </button>
                <button
                  onClick={handleStartChat}
                  className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                >
                  <FiMessageCircle className="w-5 h-5 mr-2 inline" />
                  Start Chat
                </button>
                <button
                  onClick={handleVideoCall}
                  className="flex-1 bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  <FiVideo className="w-5 h-5 mr-2 inline" />
                  Video Call
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'overview', name: 'Overview', icon: FiEye },
                    { id: 'experience', name: 'Experience', icon: FiAward },
                    { id: 'reviews', name: 'Reviews', icon: FiStar },
                    { id: 'cases', name: 'Cases', icon: FiFileText }
                  ].map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.name}</span>
                      </button>
                    )
                  })}
                </nav>
              </div>

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Education</h4>
                        <div className="space-y-2">
                          {education.map((edu, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <FiAward className="w-5 h-5 text-blue-600 mt-0.5" />
                              <div>
                                <div className="font-medium text-gray-900">{edu.degree}</div>
                                <div className="text-sm text-gray-600">{edu.institution}</div>
                                <div className="text-sm text-gray-500">{edu.year}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Certifications</h4>
                        <div className="space-y-2">
                          {certifications.map((cert, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <FiShield className="w-5 h-5 text-green-600 mt-0.5" />
                              <div>
                                <div className="font-medium text-gray-900">{cert.name}</div>
                                <div className="text-sm text-gray-600">{cert.issuer}</div>
                                <div className="text-sm text-gray-500">{cert.year}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Languages</h4>
                      <div className="flex flex-wrap gap-2">
                        {languages.map((lang, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Specializations</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {specializations.map((spec, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <FiCheck className="w-4 h-4 text-green-600" />
                            <span className="text-gray-700">{spec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Experience Tab */}
                {activeTab === 'experience' && (
                  <div className="space-y-6">
                    <div className="text-center py-8">
                      <FiAward className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Experience details coming soon...</p>
                    </div>
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                  <div className="space-y-6">
                    <div className="text-center py-8">
                      <FiStar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Reviews coming soon...</p>
                    </div>
                  </div>
                )}

                {/* Cases Tab */}
                {activeTab === 'cases' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{totalCases}</div>
                        <div className="text-sm text-gray-600">Total Cases</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{completedCases}</div>
                        <div className="text-sm text-gray-600">Completed</div>
                      </div>
                      <div className="text-center p-4 bg-yellow-50 rounded-lg">
                        <div className="text-2xl font-bold text-yellow-600">{successRate}%</div>
                        <div className="text-sm text-gray-600">Success Rate</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnhancedLawyerProfilePage
