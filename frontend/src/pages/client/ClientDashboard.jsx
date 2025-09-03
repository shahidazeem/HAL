import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FaSearch, 
  FaFileAlt, 
  FaComments, 
  FaCalendarAlt, 
  FaDollarSign, 
  FaUserTie,
  FaBell,
  FaPlus,
  FaFilter,
  FaEye,
  FaEdit,
  FaTrash,
  FaDownload,
  FaUpload,
  FaPhone,
  FaVideo,
  FaMapMarkerAlt,
  FaStar,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaBookmark,
  FaShare,
  FaFileUpload,
  FaCog,
  FaSignOutAlt,
  FaEnvelope,
  FaWhatsapp,
  FaFilePdf,
  FaFileWord,
  FaFileImage,
  FaTimes,
  FaCheck,
  FaSpinner
} from 'react-icons/fa'
import { selectUser } from '../../store/slices/authSlice'
import { openModal, showNotification } from '../../store/slices/uiSlice'
import dashboardService from '../../services/dashboardService'
import casesService from '../../services/casesService'
import lawyersService from '../../services/lawyersService'
import chatService from '../../services/chatService'
import { toast } from 'react-hot-toast'

// Import modals
import ChatModal from '../../components/chat/ChatModal'
import BookConsultationModal from '../../components/modals/BookConsultationModal'
import ContactLawyerModal from '../../components/modals/ContactLawyerModal'
import DocumentUploadModal from '../../components/modals/DocumentUploadModal'

// Import lawyer components
import AdvancedLawyerFilters from '../../components/lawyers/AdvancedLawyerFilters'
import EnhancedLawyerCard from '../../components/lawyers/EnhancedLawyerCard'

const ClientDashboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  
  // State management
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [lawyers, setLawyers] = useState([])
  const [filteredLawyers, setFilteredLawyers] = useState([])
  const [selectedLawyer, setSelectedLawyer] = useState(null)
  const [showChatModal, setShowChatModal] = useState(false)
  const [showConsultationModal, setShowConsultationModal] = useState(false)
  const [showContactModal, setShowContactModal] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadNotifications, setUnreadNotifications] = useState(0)

  // Lawyer search and filter states
  const [lawyerFilters, setLawyerFilters] = useState({
    search: '',
    specializations: [],
    cities: [],
    experience: 'any',
    rating: 'any',
    priceRange: 'any',
    availability: 'any',
    sortBy: 'relevance',
    languages: [],
    certifications: []
  })
  const [savedLawyers, setSavedLawyers] = useState([])
  const [favoriteLawyers, setFavoriteLawyers] = useState([])
  const [lawyerSearchLoading, setLawyerSearchLoading] = useState(false)

  // Real data from API
  const [stats, setStats] = useState({
    activeCases: 0,
    totalCases: 0,
    messages: 0,
    upcomingHearings: 0,
    totalSpent: 0,
    savedLawyers: 0
  })

  const [activeCases, setActiveCases] = useState([])
  const [recentMessages, setRecentMessages] = useState([])
  const [upcomingHearings, setUpcomingHearings] = useState([])
  const [documents, setDocuments] = useState([])

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch stats
      const statsResponse = await dashboardService.getClientStats()
      setStats(statsResponse.data.data)
      
      // Fetch cases
      const casesResponse = await dashboardService.getClientCases()
      setActiveCases(casesResponse.data.data)
      
      // Fetch messages
      const messagesResponse = await dashboardService.getClientMessages()
      setRecentMessages(messagesResponse.data.data)
      
      // Fetch hearings
      const hearingsResponse = await dashboardService.getClientHearings()
      setUpcomingHearings(hearingsResponse.data.data)
      
      // Fetch saved lawyers
      const lawyersResponse = await dashboardService.getClientLawyers()
      setSavedLawyers(lawyersResponse.data.data)
      
      // Fetch notifications
      const notificationsResponse = await dashboardService.getClientNotifications()
      setNotifications(notificationsResponse.data.data)
      setUnreadNotifications(notificationsResponse.data.data.filter(n => !n.read).length)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // Fetch lawyers for search
  const fetchLawyers = async () => {
    try {
      const response = await lawyersService.getLawyers()
      setLawyers(response.data.data)
      setFilteredLawyers(response.data.data)
    } catch (error) {
      console.error('Error fetching lawyers:', error)
      toast.error('Failed to load lawyers')
    }
  }

  // Fetch documents
  const fetchDocuments = async () => {
    try {
      const response = await casesService.getClientDocuments()
      setDocuments(response.data.data)
    } catch (error) {
      console.error('Error fetching documents:', error)
      toast.error('Failed to load documents')
    }
  }

  useEffect(() => {
    fetchDashboardData()
    fetchLawyers()
    fetchDocuments()
  }, [])

  // Filter lawyers based on search
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredLawyers(lawyers)
    } else {
      const filtered = lawyers.filter(lawyer =>
        lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.city.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredLawyers(filtered)
    }
  }, [searchTerm, lawyers])

  // Advanced lawyer filtering
  const applyLawyerFilters = (filters) => {
    setLawyerSearchLoading(true)
    
    let filtered = [...lawyers]

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(lawyer =>
        lawyer.name.toLowerCase().includes(searchLower) ||
        lawyer.specialization.toLowerCase().includes(searchLower) ||
        lawyer.city.toLowerCase().includes(searchLower) ||
        (lawyer.description && lawyer.description.toLowerCase().includes(searchLower))
      )
    }

    // Specialization filter
    if (filters.specializations.length > 0) {
      filtered = filtered.filter(lawyer =>
        filters.specializations.some(spec => 
          lawyer.specialization.toLowerCase().includes(spec.toLowerCase())
        )
      )
    }

    // City filter
    if (filters.cities.length > 0) {
      filtered = filtered.filter(lawyer =>
        filters.cities.includes(lawyer.city)
      )
    }

    // Experience filter
    if (filters.experience !== 'any') {
      const [min, max] = filters.experience.split('-').map(Number)
      filtered = filtered.filter(lawyer => {
        if (filters.experience === '15+') {
          return lawyer.experience >= 15
        }
        return lawyer.experience >= min && lawyer.experience <= max
      })
    }

    // Rating filter
    if (filters.rating !== 'any') {
      const minRating = parseFloat(filters.rating.replace('+', ''))
      filtered = filtered.filter(lawyer => lawyer.rating >= minRating)
    }

    // Price range filter
    if (filters.priceRange !== 'any') {
      const [min, max] = filters.priceRange.split('-').map(Number)
      filtered = filtered.filter(lawyer => {
        if (filters.priceRange === '500+') {
          return lawyer.hourlyRate >= 500
        }
        return lawyer.hourlyRate >= min && lawyer.hourlyRate <= max
      })
    }

    // Availability filter
    if (filters.availability !== 'any') {
      filtered = filtered.filter(lawyer => lawyer.available === true)
    }

    // Language filter
    if (filters.languages.length > 0) {
      filtered = filtered.filter(lawyer =>
        lawyer.languages && filters.languages.some(lang =>
          lawyer.languages.includes(lang)
        )
      )
    }

    // Certification filter
    if (filters.certifications.length > 0) {
      filtered = filtered.filter(lawyer =>
        lawyer.certifications && filters.certifications.some(cert =>
          lawyer.certifications.includes(cert)
        )
      )
    }

    // Sort results
    switch (filters.sortBy) {
      case 'rating-desc':
        filtered.sort((a, b) => b.rating - a.rating)
        break
      case 'rating-asc':
        filtered.sort((a, b) => a.rating - b.rating)
        break
      case 'experience-desc':
        filtered.sort((a, b) => b.experience - a.experience)
        break
      case 'experience-asc':
        filtered.sort((a, b) => a.experience - b.experience)
        break
      case 'price-asc':
        filtered.sort((a, b) => a.hourlyRate - b.hourlyRate)
        break
      case 'price-desc':
        filtered.sort((a, b) => b.hourlyRate - a.hourlyRate)
        break
      default:
        // Relevance sorting (default)
        break
    }

    setFilteredLawyers(filtered)
    setLawyerSearchLoading(false)
  }

  // Apply filters when filters change
  useEffect(() => {
    applyLawyerFilters(lawyerFilters)
  }, [lawyerFilters, lawyers])

  const tabs = [
    { id: 'overview', name: 'Overview', icon: FaFileAlt },
    { id: 'cases', name: 'My Cases', icon: FaFileAlt },
    { id: 'lawyers', name: 'Find Lawyers', icon: FaUserTie },
    { id: 'messages', name: 'Messages', icon: FaComments },
    { id: 'calendar', name: 'Calendar', icon: FaCalendarAlt },
    { id: 'documents', name: 'Documents', icon: FaDownload },
    { id: 'notifications', name: 'Notifications', icon: FaBell }
  ]

  const handleTabClick = (tabId) => {
    setActiveTab(tabId)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'completed': return 'text-blue-600 bg-blue-100'
      case 'cancelled': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 60) return 'bg-blue-500'
    if (progress >= 40) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  // Case management functions
  const handleCreateCase = () => {
    navigate('/cases/create')
  }

  const handleViewCase = (caseId) => {
    navigate(`/cases/${caseId}`)
  }

  const handleEditCase = (caseId) => {
    navigate(`/cases/${caseId}/edit`)
  }

  // Lawyer interaction functions
  const handleContactLawyer = (lawyer) => {
    setSelectedLawyer(lawyer)
    setShowContactModal(true)
  }

  const handleBookConsultation = (lawyer) => {
    setSelectedLawyer(lawyer)
    setShowConsultationModal(true)
  }

  const handleChatWithLawyer = (lawyer) => {
    setSelectedLawyer(lawyer)
    setShowChatModal(true)
  }

  const handleSaveLawyer = async (lawyerId) => {
    try {
      await lawyersService.saveLawyer(lawyerId)
      toast.success('Lawyer saved successfully')
      fetchDashboardData() // Refresh saved lawyers
    } catch (error) {
      toast.error('Failed to save lawyer')
    }
  }

  const handleToggleFavorite = async (lawyerId) => {
    try {
      if (favoriteLawyers.includes(lawyerId)) {
        setFavoriteLawyers(prev => prev.filter(id => id !== lawyerId))
        toast.success('Removed from favorites')
      } else {
        setFavoriteLawyers(prev => [...prev, lawyerId])
        toast.success('Added to favorites')
      }
    } catch (error) {
      toast.error('Failed to update favorites')
    }
  }

  const handleViewLawyerProfile = (lawyer) => {
    navigate(`/lawyers/${lawyer.id}`)
  }

  const handleFiltersChange = (newFilters) => {
    setLawyerFilters(newFilters)
  }

  const handleApplyFilters = (filters) => {
    setLawyerFilters(filters)
    applyLawyerFilters(filters)
  }

  const handleResetFilters = () => {
    const resetFilters = {
      search: '',
      specializations: [],
      cities: [],
      experience: 'any',
      rating: 'any',
      priceRange: 'any',
      availability: 'any',
      sortBy: 'relevance',
      languages: [],
      certifications: []
    }
    setLawyerFilters(resetFilters)
    setFilteredLawyers(lawyers)
  }

  // Document management functions
  const handleUploadDocument = () => {
    setShowUploadModal(true)
  }

  const handleDownloadDocument = (document) => {
    // Implement document download
    window.open(document.url, '_blank')
  }

  const handleFileUpload = async (files, description) => {
    try {
      const formData = new FormData()
      
      // Add multiple files
      Array.from(files).forEach((file, index) => {
        formData.append(`documents[${index}]`, file)
      })
      
      formData.append('description', description)
      formData.append('type', 'client_document')
      
      // Upload documents
      const response = await casesService.uploadClientDocuments(formData)
      
      if (response.data.success) {
        toast.success('Documents uploaded successfully')
        setShowUploadModal(false)
        fetchDocuments() // Refresh documents list
      }
    } catch (error) {
      console.error('Error uploading documents:', error)
      toast.error('Failed to upload documents')
    }
  }

  // Notification functions
  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await dashboardService.markNotificationRead(notificationId)
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      )
      setUnreadNotifications(prev => Math.max(0, prev - 1))
    } catch (error) {
      toast.error('Failed to mark notification as read')
    }
  }

  const handleDeleteNotification = async (notificationId) => {
    try {
      await dashboardService.deleteNotification(notificationId)
      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      toast.success('Notification deleted')
    } catch (error) {
      toast.error('Failed to delete notification')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Client Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button 
                  className="p-2 text-gray-400 hover:text-gray-600 relative"
                  onClick={() => setActiveTab('notifications')}
                >
                  <FaBell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>
              </div>
              
              {/* Quick Actions */}
              <Link
                to="/lawyers"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
              >
                <FaPlus className="h-4 w-4" />
                <span>Find Lawyer</span>
              </Link>
              
              <button
                onClick={handleCreateCase}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center space-x-2"
              >
                <FaFileAlt className="h-4 w-4" />
                <span>New Case</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                  {tab.id === 'notifications' && unreadNotifications > 0 && (
                    <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                      {unreadNotifications}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Cases</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.activeCases}</p>
                    <p className="text-xs text-blue-600">Out of {stats.totalCases} total</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <FaFileAlt className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Unread Messages</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.messages}</p>
                    <p className="text-xs text-green-600">New updates</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FaComments className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Upcoming Hearings</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.upcomingHearings}</p>
                    <p className="text-xs text-yellow-600">Next: Jan 18</p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <FaCalendarAlt className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Spent</p>
                    <p className="text-3xl font-bold text-gray-900">${stats.totalSpent}</p>
                    <p className="text-xs text-purple-600">This month</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <FaDollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Cases & Recent Messages */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Cases */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Active Cases</h3>
                    <Link to="/cases" className="text-blue-600 hover:text-blue-700 text-sm">
                      View All
                    </Link>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {activeCases.slice(0, 3).map((case_) => (
                      <div key={case_.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900">{case_.title}</h4>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(case_.status)}`}>
                            {case_.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">Lawyer: {case_.lawyer}</p>
                        <p className="text-sm text-gray-600 mb-3">Category: {case_.category}</p>
                        <div className="mb-3">
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{case_.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getProgressColor(case_.progress)}`}
                              style={{ width: `${case_.progress}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">Next: {case_.nextHearing}</span>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleViewCase(case_.id)}
                              className="text-blue-600 hover:text-blue-700 text-xs"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleEditCase(case_.id)}
                              className="text-green-600 hover:text-green-700 text-xs"
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Messages */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Messages</h3>
                    <button 
                      onClick={() => setActiveTab('messages')}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      View All
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentMessages.slice(0, 3).map((message) => (
                      <div key={message.id} className={`border border-gray-200 rounded-lg p-4 ${message.unread ? 'bg-blue-50' : ''}`}>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900">{message.from}</h4>
                          <span className="text-xs text-gray-500">{message.time}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-700 mb-1">{message.subject}</p>
                        <p className="text-sm text-gray-600">{message.preview}</p>
                        {message.unread && (
                          <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            New
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Hearings & Saved Lawyers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upcoming Hearings */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Upcoming Hearings</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {upcomingHearings.slice(0, 3).map((hearing) => (
                      <div key={hearing.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FaCalendarAlt className="h-6 w-6 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{hearing.case}</h4>
                          <p className="text-sm text-gray-600">{hearing.court}</p>
                          <p className="text-xs text-gray-500">{hearing.date} at {hearing.time}</p>
                        </div>
                        <div className="flex-shrink-0">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {hearing.type}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Saved Lawyers */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Saved Lawyers</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {savedLawyers.slice(0, 3).map((lawyer) => (
                      <div key={lawyer.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                            <FaUserTie className="h-6 w-6 text-gray-600" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{lawyer.name}</h4>
                          <p className="text-sm text-gray-600">{lawyer.specialization}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <FaStar className="h-3 w-3 text-yellow-500" />
                            <span className="text-xs text-gray-600">{lawyer.rating}</span>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs text-gray-600">{lawyer.experience}</span>
                          </div>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <p className="text-sm font-medium text-gray-900">${lawyer.hourlyRate}/hr</p>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            lawyer.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {lawyer.available ? 'Available' : 'Busy'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cases Tab */}
        {activeTab === 'cases' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">My Cases</h3>
                <button 
                  onClick={handleCreateCase}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
                >
                  <FaPlus className="h-4 w-4" />
                  <span>New Case</span>
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {activeCases.map((case_) => (
                  <div key={case_.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{case_.title}</h4>
                        <p className="text-sm text-gray-600">Case ID: {case_.caseNumber}</p>
                      </div>
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(case_.status)}`}>
                        {case_.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Lawyer</p>
                        <p className="text-sm text-gray-900">{case_.lawyer}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Category</p>
                        <p className="text-sm text-gray-900">{case_.category}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Court</p>
                        <p className="text-sm text-gray-900">{case_.court}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{case_.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getProgressColor(case_.progress)}`}
                          style={{ width: `${case_.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        <p>Next Hearing: {case_.nextHearing}</p>
                        <p>Last Update: {case_.lastUpdate}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewCase(case_.id)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => handleEditCase(case_.id)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleChatWithLawyer({ id: case_.lawyerId, name: case_.lawyer })}
                          className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
                        >
                          Chat
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Lawyers Tab */}
        {activeTab === 'lawyers' && (
          <div className="space-y-6">
            {/* Search and Filter Header */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Find Lawyers</h3>
                  <p className="text-sm text-gray-600">
                    {filteredLawyers.length} lawyers found
                    {Object.values(lawyerFilters).some(val => 
                      Array.isArray(val) ? val.length > 0 : val !== 'any' && val !== 'relevance'
                    ) && ' with current filters'}
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                  {/* Search Bar */}
                  <div className="relative flex-1 max-w-md">
                    <input
                      type="text"
                      placeholder="Search lawyers by name, specialization, or keywords..."
                      value={lawyerFilters.search}
                      onChange={(e) => handleFiltersChange({ ...lawyerFilters, search: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                    <FaSearch className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  </div>
                  
                  {/* Filter Button */}
                  <button
                    onClick={() => setShowFiltersModal(true)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-2 transition-colors"
                  >
                    <FaFilter className="h-4 w-4" />
                    <span>Filters</span>
                    {Object.values(lawyerFilters).some(val => 
                      Array.isArray(val) ? val.length > 0 : val !== 'any' && val !== 'relevance'
                    ) && (
                      <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                        Active
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Active Filters Display */}
              {Object.values(lawyerFilters).some(val => 
                Array.isArray(val) ? val.length > 0 : val !== 'any' && val !== 'relevance'
              ) && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex flex-wrap gap-2">
                    {lawyerFilters.specializations.map((spec, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                        {spec}
                        <button
                          onClick={() => handleFiltersChange({
                            ...lawyerFilters,
                            specializations: lawyerFilters.specializations.filter(s => s !== spec)
                          })}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {lawyerFilters.cities.map((city, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                        {city}
                        <button
                          onClick={() => handleFiltersChange({
                            ...lawyerFilters,
                            cities: lawyerFilters.cities.filter(c => c !== city)
                          })}
                          className="ml-2 text-green-600 hover:text-green-800"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {lawyerFilters.experience !== 'any' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                        Experience: {lawyerFilters.experience}
                        <button
                          onClick={() => handleFiltersChange({
                            ...lawyerFilters,
                            experience: 'any'
                          })}
                          className="ml-2 text-purple-600 hover:text-purple-800"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </span>
                    )}
                    {lawyerFilters.rating !== 'any' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                        Rating: {lawyerFilters.rating}
                        <button
                          onClick={() => handleFiltersChange({
                            ...lawyerFilters,
                            rating: 'any'
                          })}
                          className="ml-2 text-yellow-600 hover:text-yellow-800"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </span>
                    )}
                    <button
                      onClick={handleResetFilters}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700 hover:bg-gray-200"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Loading State */}
            {lawyerSearchLoading && (
              <div className="flex justify-center py-8">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Searching lawyers...</p>
                </div>
              </div>
            )}

            {/* Lawyers Grid */}
            {!lawyerSearchLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLawyers.map((lawyer) => (
                  <EnhancedLawyerCard
                    key={lawyer.id}
                    lawyer={lawyer}
                    onContact={handleContactLawyer}
                    onBook={handleBookConsultation}
                    onSave={handleSaveLawyer}
                    onView={handleViewLawyerProfile}
                    onToggleFavorite={handleToggleFavorite}
                    isSaved={savedLawyers.includes(lawyer.id)}
                    isFavorite={favoriteLawyers.includes(lawyer.id)}
                  />
                ))}
              </div>
            )}

            {/* No Results */}
            {!lawyerSearchLoading && filteredLawyers.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaUserTie className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No lawyers found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search criteria or filters to find more lawyers.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentMessages.map((message) => (
                  <div key={message.id} className={`border border-gray-200 rounded-lg p-4 ${message.unread ? 'bg-blue-50' : ''}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-gray-900">{message.from}</h4>
                      <span className="text-xs text-gray-500">{message.time}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-700 mb-1">{message.subject}</p>
                    <p className="text-sm text-gray-600 mb-3">{message.preview}</p>
                    <div className="flex justify-between items-center">
                      {message.unread && (
                        <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          New
                        </span>
                      )}
                      <button
                        onClick={() => handleChatWithLawyer({ id: message.lawyerId, name: message.from })}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Calendar</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {upcomingHearings.map((hearing) => (
                  <div key={hearing.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FaCalendarAlt className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{hearing.case}</h4>
                      <p className="text-sm text-gray-600">{hearing.court}</p>
                      <p className="text-xs text-gray-500">{hearing.date} at {hearing.time}</p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {hearing.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Documents</h3>
                <button
                  onClick={handleUploadDocument}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
                >
                  <FaUpload className="h-4 w-4" />
                  <span>Upload Document</span>
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {documents.map((document) => (
                  <div key={document.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                        {document.type === 'pdf' && <FaFilePdf className="h-5 w-5 text-red-500" />}
                        {document.type === 'doc' && <FaFileWord className="h-5 w-5 text-blue-500" />}
                        {document.type === 'image' && <FaFileImage className="h-5 w-5 text-green-500" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{document.name}</h4>
                        <p className="text-sm text-gray-600">{document.case}</p>
                        <p className="text-xs text-gray-500">Uploaded: {document.uploadDate}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDownloadDocument(document)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <FaDownload className="h-4 w-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-700">
                        <FaShare className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`border border-gray-200 rounded-lg p-4 ${!notification.read ? 'bg-blue-50' : ''}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-gray-900">{notification.title}</h4>
                      <span className="text-xs text-gray-500">{notification.time}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{notification.message}</p>
                    <div className="flex justify-between items-center">
                      {!notification.read && (
                        <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          New
                        </span>
                      )}
                      <div className="flex space-x-2">
                        {!notification.read && (
                          <button
                            onClick={() => handleMarkNotificationRead(notification.id)}
                            className="text-green-600 hover:text-green-700 text-sm"
                          >
                            Mark as Read
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteNotification(notification.id)}
                          className="text-red-600 hover:text-red-700 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        {showChatModal && selectedLawyer && (
          <ChatModal
            isOpen={showChatModal}
            onClose={() => setShowChatModal(false)}
            lawyer={selectedLawyer}
          />
        )}

        {showConsultationModal && selectedLawyer && (
          <BookConsultationModal
            isOpen={showConsultationModal}
            onClose={() => setShowConsultationModal(false)}
            lawyer={selectedLawyer}
          />
        )}

        {showContactModal && selectedLawyer && (
          <ContactLawyerModal
            isOpen={showContactModal}
            onClose={() => setShowContactModal(false)}
            lawyer={selectedLawyer}
          />
        )}

        {showUploadModal && (
          <DocumentUploadModal
            isOpen={showUploadModal}
            onClose={() => setShowUploadModal(false)}
            onUpload={handleFileUpload}
          />
        )}

        {showFiltersModal && (
          <AdvancedLawyerFilters
            isOpen={showFiltersModal}
            onClose={() => setShowFiltersModal(false)}
            filters={lawyerFilters}
            onFiltersChange={handleFiltersChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
          />
        )}
      </div>
    </div>
  )
}

export default ClientDashboard
