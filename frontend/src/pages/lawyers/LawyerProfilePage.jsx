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
  FiMoreVertical,
  FiGlobe,
  FiLinkedin,
  FiTwitter,
  FiDownload,
  FiEye,
  FiShield,
  FiTrendingUp,
  FiFileText,
  FiCamera,
  FiPlay
} from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

import { getLawyerById } from '../../store/slices/lawyersSlice'
import { selectCurrentLawyer, selectCurrentLawyerLoading } from '../../store/slices/lawyersSlice'
import { selectUser, selectIsAuthenticated } from '../../store/slices/authSlice'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import ReviewCard from '../../components/reviews/ReviewCard'
import ContactLawyerModal from '../../components/modals/ContactLawyerModal'
import BookConsultationModal from '../../components/modals/BookConsultationModal'
import ChatModal from '../../components/chat/ChatModal'
import VideoCallModal from '../../components/chat/VideoCallModal'

const LawyerProfilePage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const lawyer = useSelector(selectCurrentLawyer)
  const loading = useSelector(selectCurrentLawyerLoading)
  const user = useSelector(selectUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const [activeTab, setActiveTab] = useState('overview')
  const [showContactModal, setShowContactModal] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showChatModal, setShowChatModal] = useState(false)
  const [showVideoCallModal, setShowVideoCallModal] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [showFullBio, setShowFullBio] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  useEffect(() => {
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
    setShowChatModal(true)
  }

  const handleVideoCall = () => {
    if (!isAuthenticated) {
      toast.error('Please login to start a video call')
      navigate('/login')
      return
    }
    setShowVideoCallModal(true)
  }

  const handleBookConsultation = () => {
    if (!isAuthenticated) {
      toast.error('Please login to book a consultation')
      navigate('/login')
      return
    }
    setShowBookingModal(true)
  }

  const handleContactLawyer = () => {
    if (!isAuthenticated) {
      toast.error('Please login to contact the lawyer')
      navigate('/login')
      return
    }
    setShowContactModal(true)
  }

  const toggleFavorite = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to favorites')
      navigate('/login')
      return
    }
    setIsFavorite(!isFavorite)
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites')
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${lawyer?.userId?.name} - Lawyer Profile`,
        text: `Check out ${lawyer?.userId?.name}'s profile on our platform`,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Profile link copied to clipboard')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading lawyer profile..." />
      </div>
    )
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Lawyer Not Found</h2>
          <p className="text-gray-600 mb-4">The lawyer profile you're looking for doesn't exist.</p>
          <button 
            onClick={() => navigate('/lawyers')}
            className="btn-primary"
          >
            Browse All Lawyers
          </button>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'reviews', label: `Reviews (${lawyer.reviews?.length || 0})` },
    { id: 'experience', label: 'Experience' },
    { id: 'credentials', label: 'Credentials' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'contact', label: 'Contact' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section - PakWheels Style */}
      <div className="relative bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Info */}
            <div className="lg:col-span-2">
              <div className="flex flex-col sm:flex-row gap-6">
                {/* Profile Image */}
                <div className="flex-shrink-0">
                  <div className="relative">
                    <img
                      src={lawyer.profileImage?.url || '/default-avatar.png'}
                      alt={lawyer.userId?.name}
                      className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl object-cover border-4 border-white shadow-lg"
                    />
                    {lawyer.isApproved && (
                      <div className="absolute -bottom-2 -right-2 bg-green-500 p-2 rounded-full">
                        <FiShield className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Basic Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        {lawyer.userId?.name}
                      </h1>
                      <div className="flex items-center mt-1">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <FiStar
                              key={i}
                              className={`w-5 h-5 ${
                                i < Math.floor(lawyer.rating?.average || 0)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm text-gray-600">
                            {lawyer.rating?.average?.toFixed(1) || '0.0'} ({lawyer.rating?.count || 0} reviews)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={toggleFavorite}
                        className={`p-2 rounded-lg border ${isFavorite ? 'bg-red-50 border-red-200 text-red-600' : 'bg-gray-50 border-gray-200 text-gray-600'} hover:scale-105 transition-transform`}
                      >
                        <FiHeart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <button 
                        onClick={handleShare}
                        className="p-2 rounded-lg border bg-gray-50 border-gray-200 text-gray-600 hover:scale-105 transition-transform"
                      >
                        <FiShare2 className="w-5 h-5" />
                      </button>
                      <div className="relative">
                        <button className="p-2 rounded-lg border bg-gray-50 border-gray-200 text-gray-600 hover:scale-105 transition-transform">
                          <FiMoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Key Details */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center text-gray-600">
                      <FiMapPin className="w-5 h-5 mr-2" />
                      <span>{lawyer.cities?.map(city => city.name).join(', ') || 'Location not specified'}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiClock className="w-5 h-5 mr-2" />
                      <span>{lawyer.experienceYears} years experience</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiUsers className="w-5 h-5 mr-2" />
                      <span>{lawyer.totalCases || 0} cases handled</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiTrendingUp className="w-5 h-5 mr-2" />
                      <span>{((lawyer.completedCases / lawyer.totalCases) * 100 || 0).toFixed(0)}% success rate</span>
                    </div>
                  </div>

                  {/* Specializations */}
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Specializations</h3>
                    <div className="flex flex-wrap gap-2">
                      {lawyer.serviceTypes?.map((service, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Pricing & Actions */}
            <div className="lg:col-span-1">
              <div className="bg-white border rounded-xl p-6 shadow-sm">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-gray-900">
                    ${lawyer.fees?.consultationFee || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">per consultation</div>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={handleBookConsultation}
                    className="w-full btn-primary text-center"
                  >
                    <FiCalendar className="w-5 h-5 mr-2" />
                    Book Consultation
                  </button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={handleStartChat}
                      className="btn-secondary text-center"
                    >
                      <FiMessageCircle className="w-4 h-4 mr-1" />
                      Chat
                    </button>
                    <button 
                      onClick={handleVideoCall}
                      className="btn-secondary text-center"
                    >
                      <FiVideo className="w-4 h-4 mr-1" />
                      Call
                    </button>
                  </div>

                  <button 
                    onClick={handleContactLawyer}
                    className="w-full btn-outline text-center"
                  >
                    <FiMail className="w-5 h-5 mr-2" />
                    Send Message
                  </button>
                </div>

                {/* Availability Indicator */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Availability</span>
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                      <span className="text-sm font-medium text-green-600">Available</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Usually responds within 2 hours
                  </div>
                </div>

                {/* Contact Info */}
                <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <FiPhone className="w-4 h-4 mr-2" />
                      <span className="text-sm">Phone</span>
                    </div>
                    <button className="text-sm text-primary-600 hover:text-primary-700">
                      Show Number
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <FiMail className="w-4 h-4 mr-2" />
                      <span className="text-sm">Email</span>
                    </div>
                    <button className="text-sm text-primary-600 hover:text-primary-700">
                      Show Email
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="mt-6 bg-white border rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Response Rate</span>
                    <span className="font-semibold">95%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Profile Views</span>
                    <span className="font-semibold">1.2K</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Member Since</span>
                    <span className="font-semibold">
                      {format(new Date(lawyer.userId?.createdAt), 'MMM yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Last Active</span>
                    <span className="font-semibold text-green-600">Online now</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="mt-8 border-b border-gray-200">
            <div className="flex space-x-8 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* About Section */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
                  <div className="prose max-w-none">
                    <p className="text-gray-600 leading-relaxed">
                      {showFullBio ? lawyer.about : `${lawyer.about?.substring(0, 300)}...`}
                    </p>
                    {lawyer.about?.length > 300 && (
                      <button
                        onClick={() => setShowFullBio(!showFullBio)}
                        className="text-primary-600 hover:text-primary-700 font-medium mt-2"
                      >
                        {showFullBio ? 'Show Less' : 'Read More'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Practice Areas */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Practice Areas</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {lawyer.serviceTypes?.map((service, index) => (
                      <div key={index} className="flex items-center p-3 border rounded-lg">
                        <FiBookOpen className="w-5 h-5 text-primary-600 mr-3" />
                        <span className="font-medium">{service}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Court Types */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Court Experience</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {lawyer.courtTypes?.map((court, index) => (
                      <div key={index} className="flex items-center p-3 border rounded-lg">
                        <FiShield className="w-5 h-5 text-primary-600 mr-3" />
                        <span className="font-medium">{court}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Reviews */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">Recent Reviews</h2>
                    <button 
                      onClick={() => setActiveTab('reviews')}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View All
                    </button>
                  </div>
                  <div className="space-y-4">
                    {lawyer.reviews?.slice(0, 3).map((review, index) => (
                      <ReviewCard key={index} review={review} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Client Reviews</h2>
                <div className="space-y-6">
                  {lawyer.reviews?.map((review, index) => (
                    <ReviewCard key={index} review={review} detailed />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Experience</h2>
                  <div className="space-y-6">
                    <div className="border-l-4 border-primary-600 pl-6">
                      <h3 className="text-lg font-semibold text-gray-900">Senior Partner</h3>
                      <p className="text-gray-600">ABC Law Firm</p>
                      <p className="text-sm text-gray-500">2018 - Present</p>
                      <p className="mt-2 text-gray-700">
                        Leading a team of 10 lawyers, specializing in corporate law and commercial litigation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'credentials' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Education & Credentials</h2>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <FiAward className="w-6 h-6 text-primary-600 mt-1" />
                      <div>
                        <h3 className="font-semibold text-gray-900">Bar Council Certificate</h3>
                        <p className="text-gray-600">Licensed to practice law - {lawyer.barCouncilNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Office Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((index) => (
                    <div key={index} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={`/office-${index}.jpg`}
                        alt={`Office ${index}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => setSelectedImageIndex(index)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <FiMapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Office Address</p>
                      <p className="text-gray-600">123 Law Street, Legal District, City</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FiClock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Office Hours</p>
                      <p className="text-gray-600">Mon - Fri: 9:00 AM - 6:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Similar Lawyers */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Similar Lawyers</h3>
              <div className="space-y-4">
                {[1, 2, 3].map((index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <img
                      src={`/lawyer-${index}.jpg`}
                      alt="Lawyer"
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">John Doe</p>
                      <p className="text-sm text-gray-600">Corporate Law</p>
                      <div className="flex items-center mt-1">
                        <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">4.8</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showContactModal && (
        <ContactLawyerModal
          lawyer={lawyer}
          onClose={() => setShowContactModal(false)}
        />
      )}

      {showBookingModal && (
        <BookConsultationModal
          lawyer={lawyer}
          onClose={() => setShowBookingModal(false)}
        />
      )}

      {showChatModal && (
        <ChatModal
          lawyer={lawyer}
          onClose={() => setShowChatModal(false)}
        />
      )}

      {showVideoCallModal && (
        <VideoCallModal
          lawyer={lawyer}
          onClose={() => setShowVideoCallModal(false)}
        />
      )}
    </div>
  )
}

export default LawyerProfilePage



