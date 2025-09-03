import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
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
  FiChevronRight,
  FiArrowLeft,
  FiGlobe,
  FiLinkedin,
  FiTwitter,
  FiFacebook,
  FiInstagram,
  FiEye,
  FiDownload,
  FiBookmark,
  FiFlag
} from 'react-icons/fi'
import toast from 'react-hot-toast'

import { getLawyerById } from '../../store/slices/lawyersSlice'
import { selectCurrentLawyer, selectCurrentLawyerLoading } from '../../store/slices/lawyersSlice'
import { selectUser, selectIsAuthenticated } from '../../store/slices/authSlice'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const PublicLawyerProfilePage = () => {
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
  const [showContactModal, setShowContactModal] = useState(false)

  useEffect(() => {
    if (id) {
      dispatch(getLawyerById(id))
    }
  }, [dispatch, id])

  const handleStartChat = () => {
    if (!isAuthenticated) {
      toast.error('Please login to start a chat')
      navigate('/login', { state: { from: `/lawyers/${id}` } })
      return
    }
    toast.success('Chat feature coming soon!')
  }

  const handleVideoCall = () => {
    if (!isAuthenticated) {
      toast.error('Please login to start a video call')
      navigate('/login', { state: { from: `/lawyers/${id}` } })
      return
    }
    toast.success('Video call feature coming soon!')
  }

  const handleBookConsultation = () => {
    if (!isAuthenticated) {
      toast.error('Please login to book a consultation')
      navigate('/login', { state: { from: `/lawyers/${id}` } })
      return
    }
    toast.success('Booking feature coming soon!')
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard!')
  }

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      toast.error('Please login to save favorites')
      navigate('/login', { state: { from: `/lawyers/${id}` } })
      return
    }
    setIsFavorite(!isFavorite)
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites')
  }

  const handleContactClick = () => {
    setShowContactModal(true)
  }

  const handleDownloadProfile = () => {
    // Create a simple text version of the profile for download
    const profileText = `
${lawyer?.user?.name || 'Lawyer Name'}
${lawyer?.serviceTypes?.join(', ') || 'Practice Areas'}

Experience: ${lawyer?.experienceYears || 0} years
Rating: ${lawyer?.rating || 0}/5 stars
Success Rate: ${lawyer?.successRate || 0}%

About:
${lawyer?.about || 'No description available'}

Contact Information:
Phone: ${lawyer?.contact?.phone || 'Not available'}
Email: ${lawyer?.contact?.email || 'Not available'}
Location: ${lawyer?.cities?.map(city => city.name).join(', ') || 'Not available'}

Consultation Fee: Rs. ${lawyer?.fees?.consultationFee || 0}
    `.trim()

    const blob = new Blob([profileText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${lawyer?.user?.name || 'lawyer'}-profile.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Profile downloaded!')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading lawyer profile..." />
      </div>
    )
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Lawyer Not Found</h2>
          <p className="text-gray-600 mb-6">The lawyer you're looking for doesn't exist or has been removed.</p>
          <Link to="/lawyers" className="btn-primary">
            Browse Other Lawyers
          </Link>
        </div>
      </div>
    )
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FiStar
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ))
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* About Section */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">About</h3>
              <div className="text-gray-700 leading-relaxed">
                {showFullBio ? (
                  <p>{lawyer.about}</p>
                ) : (
                  <p>
                    {lawyer.about?.length > 300 
                      ? `${lawyer.about.substring(0, 300)}...` 
                      : lawyer.about
                    }
                  </p>
                )}
                {lawyer.about?.length > 300 && (
                  <button
                    onClick={() => setShowFullBio(!showFullBio)}
                    className="text-blue-600 hover:text-blue-700 font-medium mt-2"
                  >
                    {showFullBio ? 'Show less' : 'Read more'}
                  </button>
                )}
              </div>
            </div>

            {/* Practice Areas */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Practice Areas</h3>
              <div className="flex flex-wrap gap-2">
                {lawyer.serviceTypes?.map((service, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    <FiBookOpen className="w-4 h-4 mr-1" />
                    {service}
                  </span>
                ))}
              </div>
            </div>

            {/* Experience & Achievements */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Experience & Achievements</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Experience</h4>
                  <div className="flex items-center text-gray-600">
                    <FiClock className="w-5 h-5 mr-2" />
                    <span>{lawyer.experienceYears || 0} years of experience</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Success Rate</h4>
                  <div className="flex items-center text-gray-600">
                    <FiTrendingUp className="w-5 h-5 mr-2" />
                    <span>{lawyer.successRate || 0}% success rate</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Total Cases</h4>
                  <div className="flex items-center text-gray-600">
                    <FiFileText className="w-5 h-5 mr-2" />
                    <span>{lawyer.totalCases || 0} cases handled</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Languages</h4>
                  <div className="flex items-center text-gray-600">
                    <FiUsers className="w-5 h-5 mr-2" />
                    <span>{lawyer.languages?.join(', ') || 'English, Urdu'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Location & Availability */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Location & Availability</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Practice Areas</h4>
                  <div className="flex flex-wrap gap-2">
                    {lawyer.cities?.map((city, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                      >
                        <FiMapPin className="w-4 h-4 mr-1" />
                        {city.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Availability</h4>
                  <div className="flex items-center text-gray-600">
                    <FiCalendar className="w-5 h-5 mr-2" />
                    <span>{lawyer.availability || 'Weekdays 9 AM - 6 PM'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'reviews':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Client Reviews</h3>
            <div className="space-y-4">
              {/* Mock reviews - in real app, these would come from API */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                      AS
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Ahmed Saeed</h4>
                      <div className="flex items-center">
                        {renderStars(5)}
                        <span className="text-sm text-gray-500 ml-2">2 months ago</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-gray-700">
                  Excellent lawyer! Very professional and helped me win my case. Highly recommended.
                </p>
              </div>

              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                      MK
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Maria Khan</h4>
                      <div className="flex items-center">
                        {renderStars(4)}
                        <span className="text-sm text-gray-500 ml-2">1 month ago</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-gray-700">
                  Very knowledgeable in family law. Made the process much easier than expected.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                      RJ
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Rashid Javed</h4>
                      <div className="flex items-center">
                        {renderStars(5)}
                        <span className="text-sm text-gray-500 ml-2">3 weeks ago</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-gray-700">
                  Outstanding service! Clear communication and excellent results. Will definitely recommend.
                </p>
              </div>
            </div>
          </div>
        )

      case 'cases':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Cases</h3>
            <div className="space-y-4">
              {/* Mock cases - in real app, these would come from API */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">Property Dispute Resolution</h4>
                  <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded-full">Won</span>
                </div>
                <p className="text-gray-600 text-sm mb-2">
                  Successfully resolved a complex property dispute involving multiple parties.
                </p>
                <div className="flex items-center text-xs text-gray-500">
                  <FiCalendar className="w-3 h-3 mr-1" />
                  <span>Completed 2 months ago</span>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">Corporate Contract Negotiation</h4>
                  <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded-full">Settled</span>
                </div>
                <p className="text-gray-600 text-sm mb-2">
                  Negotiated favorable terms for a major corporate client in contract dispute.
                </p>
                <div className="flex items-center text-xs text-gray-500">
                  <FiCalendar className="w-3 h-3 mr-1" />
                  <span>Completed 1 month ago</span>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">Family Law Mediation</h4>
                  <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded-full">Resolved</span>
                </div>
                <p className="text-gray-600 text-sm mb-2">
                  Successfully mediated a complex family law case with amicable resolution.
                </p>
                <div className="flex items-center text-xs text-gray-500">
                  <FiCalendar className="w-3 h-3 mr-1" />
                  <span>Completed 3 weeks ago</span>
                </div>
              </div>
            </div>
          </div>
        )

      case 'contact':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <FiPhone className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Phone</p>
                  <p className="text-gray-600">{lawyer.contact?.phone || 'Not available'}</p>
                </div>
              </div>

              <div className="flex items-center">
                <FiMail className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Email</p>
                  <p className="text-gray-600">{lawyer.contact?.email || 'Not available'}</p>
                </div>
              </div>

              <div className="flex items-center">
                <FiMapPin className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Office Address</p>
                  <p className="text-gray-600">
                    {lawyer.contact?.address?.street || 'Address not available'}
                    {lawyer.contact?.address?.city && `, ${lawyer.contact.address.city}`}
                    {lawyer.contact?.address?.zipCode && ` ${lawyer.contact.address.zipCode}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center">
                <FiGlobe className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Website</p>
                  <p className="text-gray-600">{lawyer.contact?.website || 'Not available'}</p>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="pt-4 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3">Social Media</h4>
                <div className="flex space-x-4">
                  {lawyer.contact?.linkedin && (
                    <a href={lawyer.contact.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                      <FiLinkedin className="w-5 h-5" />
                    </a>
                  )}
                  {lawyer.contact?.twitter && (
                    <a href={lawyer.contact.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-500">
                      <FiTwitter className="w-5 h-5" />
                    </a>
                  )}
                  {lawyer.contact?.facebook && (
                    <a href={lawyer.contact.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                      <FiFacebook className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <FiArrowLeft className="w-5 h-5 mr-2" />
              Back
            </button>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleShare}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <FiShare2 className="w-4 h-4 mr-2" />
                Share
              </button>
              <button
                onClick={handleDownloadProfile}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <FiDownload className="w-4 h-4 mr-2" />
                Download
              </button>
              <button
                onClick={handleToggleFavorite}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                  isFavorite
                    ? 'text-red-700 bg-red-50 border border-red-200'
                    : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <FiHeart className={`w-4 h-4 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-8">
              {/* Profile Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="text-center">
                  <div className="relative inline-block">
                    <img
                      src={lawyer.profileImage || '/default-lawyer-avatar.png'}
                      alt={lawyer.user?.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                    {lawyer.isApproved && (
                      <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1">
                        <FiShield className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mt-4">{lawyer.user?.name}</h1>
                  <p className="text-gray-600 mt-1">{lawyer.serviceTypes?.join(', ')}</p>
                  
                  {/* Rating */}
                  <div className="flex items-center justify-center mt-3">
                    <div className="flex items-center">
                      {renderStars(lawyer.rating || 0)}
                      <span className="text-gray-600 ml-2">({lawyer.rating || 0})</span>
                    </div>
                  </div>

                  {/* Key Stats */}
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{lawyer.experienceYears || 0}</div>
                      <div className="text-sm text-gray-600">Years</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{lawyer.successRate || 0}%</div>
                      <div className="text-sm text-gray-600">Success</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{lawyer.totalCases || 0}</div>
                      <div className="text-sm text-gray-600">Cases</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 space-y-3">
                <button
                  onClick={handleBookConsultation}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <FiCalendar className="w-5 h-5 inline mr-2" />
                  Book Consultation
                </button>
                
                <button
                  onClick={handleStartChat}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  <FiMessageCircle className="w-5 h-5 inline mr-2" />
                  Start Chat
                </button>
                
                <button
                  onClick={handleVideoCall}
                  className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors"
                >
                  <FiVideo className="w-5 h-5 inline mr-2" />
                  Video Call
                </button>
                
                <button
                  onClick={handleContactClick}
                  className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  <FiPhone className="w-5 h-5 inline mr-2" />
                  Contact Info
                </button>
              </div>

              {/* Quick Info */}
              <div className="p-6 bg-gray-50 rounded-b-xl">
                <h3 className="font-medium text-gray-900 mb-3">Quick Info</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <FiDollarSign className="w-4 h-4 mr-2" />
                    <span>Consultation: Rs. {lawyer.fees?.consultationFee || 0}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <FiMapPin className="w-4 h-4 mr-2" />
                    <span>{lawyer.cities?.map(city => city.name).join(', ') || 'Location not specified'}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <FiClock className="w-4 h-4 mr-2" />
                    <span>{lawyer.availability || 'Weekdays 9 AM - 6 PM'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Content */}
          <div className="lg:col-span-2 mt-8 lg:mt-0">
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'overview', label: 'Overview', icon: FiEye },
                    { id: 'reviews', label: 'Reviews', icon: FiStar },
                    { id: 'cases', label: 'Cases', icon: FiFileText },
                    { id: 'contact', label: 'Contact', icon: FiPhone }
                  ].map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {tab.label}
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>

            {/* Tab Content */}
            {renderTabContent()}
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Contact Information</h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <FiPhone className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Phone</p>
                  <p className="text-gray-600">{lawyer.contact?.phone || 'Not available'}</p>
                </div>
              </div>

              <div className="flex items-center">
                <FiMail className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Email</p>
                  <p className="text-gray-600">{lawyer.contact?.email || 'Not available'}</p>
                </div>
              </div>

              <div className="flex items-center">
                <FiMapPin className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Office Address</p>
                  <p className="text-gray-600">
                    {lawyer.contact?.address?.street || 'Address not available'}
                    {lawyer.contact?.address?.city && `, ${lawyer.contact.address.city}`}
                    {lawyer.contact?.address?.zipCode && ` ${lawyer.contact.address.zipCode}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => setShowContactModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200"
              >
                Close
              </button>
              {lawyer.contact?.phone && (
                <a
                  href={`tel:${lawyer.contact.phone}`}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 text-center"
                >
                  Call Now
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PublicLawyerProfilePage
