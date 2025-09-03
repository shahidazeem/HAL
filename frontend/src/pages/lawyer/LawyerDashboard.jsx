import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FaFileAlt, 
  FaUsers, 
  FaDollarSign, 
  FaGavel, 
  FaCalendarAlt, 
  FaComments, 
  FaPhone, 
  FaVideo,
  FaPlus,
  FaSearch,
  FaFilter,
  FaTimes,
  FaMapMarkerAlt,
  FaBuilding
} from 'react-icons/fa'
import casesService from '../../services/casesService'
import api from '../../services/api'
import { toast } from 'react-hot-toast'

const LawyerDashboard = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    activeCases: 0,
    totalCases: 0,
    clients: 0,
    monthlyEarnings: 0,
    successRate: 0,
    upcomingHearings: 0
  })
  const [activeCases, setActiveCases] = useState([])
  const [recentClients, setRecentClients] = useState([])
  const [upcomingHearings, setUpcomingHearings] = useState([])
  const [recentMessages, setRecentMessages] = useState([])
  
  // Case creation modal state
  const [showCaseModal, setShowCaseModal] = useState(false)
  const [caseFormData, setCaseFormData] = useState({
    title: '',
    description: '',
    caseType: '',
    priority: 'medium',
    city: '',
    court: '',
    estimatedDuration: '',
    clientNotes: '',
    tags: '',
    clientId: ''
  })
  const [cities, setCities] = useState([])
  const [courts, setCourts] = useState([])
  const [clients, setClients] = useState([])
  const [loadingForm, setLoadingForm] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  const tabs = [
    { id: 'overview', name: 'Overview', icon: FaFileAlt },
    { id: 'cases', name: 'Cases', icon: FaGavel },
    { id: 'clients', name: 'Clients', icon: FaUsers },
    { id: 'schedule', name: 'Schedule', icon: FaCalendarAlt },
    { id: 'messages', name: 'Messages', icon: FaComments },
    { id: 'billing', name: 'Billing', icon: FaDollarSign }
  ]

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      console.log('Fetching dashboard data...')
      
      // Fetch all cases for the lawyer
      const allCasesResponse = await casesService.getCases()
      console.log('All cases response:', allCasesResponse.data)
      
      const allCasesData = allCasesResponse.data.data?.cases || []
      console.log('All cases data:', allCasesData)
      
      // Filter active cases (in_progress, accepted, pending)
      const activeCasesData = allCasesData.filter(case_ => 
        ['in_progress', 'accepted', 'pending'].includes(case_.status)
      )
      
      // Fetch upcoming hearings
      let hearingsData = []
      try {
        const hearingsResponse = await casesService.getUpcomingHearings(30)
        hearingsData = hearingsResponse.data.data || []
      } catch (hearingError) {
        console.log('No upcoming hearings or error:', hearingError)
      }
      
      // Get unique clients from all cases
      const uniqueClients = [...new Set(allCasesData.map(case_ => case_.clientId?._id).filter(Boolean))]
      
      // Calculate success rate from completed cases
      const completedCases = allCasesData.filter(case_ => case_.status === 'completed')
      const successRate = allCasesData.length > 0 ? Math.round((completedCases.length / allCasesData.length) * 100) : 0
      
      // Calculate monthly earnings (placeholder - would need billing integration)
      const monthlyEarnings = allCasesData.length * 1000 // Placeholder calculation
      
      console.log('Calculated stats:', {
        activeCases: activeCasesData.length,
        totalCases: allCasesData.length,
        clients: uniqueClients.length,
        monthlyEarnings,
        successRate
      })
      
      setStats({
        activeCases: activeCasesData.length,
        totalCases: allCasesData.length,
        clients: uniqueClients.length,
        monthlyEarnings,
        successRate,
        upcomingHearings: hearingsData.length
      })
      
      setActiveCases(activeCasesData.slice(0, 5)) // Show only 5 most recent
      setUpcomingHearings(hearingsData.slice(0, 5)) // Show only 5 upcoming
      
      // Set recent clients (from all cases, not just active)
      const clientsData = allCasesData
        .filter(case_ => case_.clientId) // Filter out cases without client
        .map(case_ => ({
          id: case_.clientId._id,
          name: case_.clientId.name,
          email: case_.clientId.email,
          cases: 1, // TODO: Count total cases per client
          lastContact: new Date(case_.updatedAt).toLocaleDateString()
        }))
        .filter((client, index, self) => 
          index === self.findIndex(c => c.id === client.id)
        ) // Remove duplicates
      
      setRecentClients(clientsData.slice(0, 5))
      
      // TODO: Fetch recent messages
      setRecentMessages([])
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      console.error('Error details:', error.response?.data)
      toast.error('Failed to load dashboard data: ' + (error.response?.data?.message || error.message))
      
      // Set default values if API fails
      setStats({
        activeCases: 0,
        totalCases: 0,
        clients: 0,
        monthlyEarnings: 0,
        successRate: 0,
        upcomingHearings: 0
      })
      setActiveCases([])
      setRecentClients([])
      setUpcomingHearings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleTabClick = (tabId) => {
    if (tabId === 'cases') {
      // Navigate to lawyer cases page
      navigate('/lawyer/cases')
    } else {
      setActiveTab(tabId)
    }
  }

  // Fetch form data for case creation
  const fetchFormData = async () => {
    try {
      setLoadingForm(true)
      
      // Fetch cities
      const citiesResponse = await api.get('/cities')
      setCities(citiesResponse.data.data || [])

      // Fetch clients
      const clientsResponse = await api.get('/users?role=client')
      console.log('Clients API response:', clientsResponse.data)
      setClients(clientsResponse.data.data.users || [])
      
      console.log('Form data loaded successfully:', {
        cities: citiesResponse.data.data?.length || 0,
        clients: clientsResponse.data.data.users?.length || 0
      })
    } catch (error) {
      console.error('Error fetching form data:', error)
      toast.error('Failed to load form data: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoadingForm(false)
    }
  }

  // Fetch courts when city changes
  const fetchCourts = async (cityId) => {
    if (cityId) {
      try {
        const response = await api.get(`/courts?city=${cityId}`)
        setCourts(response.data.data || [])
      } catch (error) {
        console.error('Error fetching courts:', error)
        setCourts([])
      }
    } else {
      setCourts([])
    }
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setCaseFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Clear errors when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }

    // Fetch courts when city changes
    if (name === 'city') {
      fetchCourts(value)
      setCaseFormData(prev => ({
        ...prev,
        court: '' // Reset court when city changes
      }))
    }
  }

  // Validate form
  const validateForm = () => {
    const errors = {}
    
    if (!caseFormData.title.trim()) {
      errors.title = 'Case title is required'
    }
    
    if (!caseFormData.description.trim()) {
      errors.description = 'Case description is required'
    } else if (caseFormData.description.length < 50) {
      errors.description = 'Description must be at least 50 characters'
    }
    
    if (!caseFormData.caseType) {
      errors.caseType = 'Please select a case type'
    }

    if (!caseFormData.clientId) {
      errors.clientId = 'Please select a client'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle form submission
  const handleSubmitCase = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      setLoadingForm(true)
      
      const caseData = {
        title: caseFormData.title,
        description: caseFormData.description,
        caseType: caseFormData.caseType,
        priority: caseFormData.priority,
        court: caseFormData.court || null,
        estimatedDuration: caseFormData.estimatedDuration,
        clientNotes: caseFormData.clientNotes,
        tags: caseFormData.tags ? caseFormData.tags.split(',').map(tag => tag.trim()) : [],
        clientId: caseFormData.clientId
      }

      await casesService.createCase(caseData)
      toast.success('Case created successfully!')
      
      // Reset form and close modal
      setCaseFormData({
        title: '',
        description: '',
        caseType: '',
        priority: 'medium',
        city: '',
        court: '',
        estimatedDuration: '',
        clientNotes: '',
        tags: '',
        clientId: ''
      })
      setShowCaseModal(false)
      
      // Refresh dashboard data
      fetchDashboardData()
      
    } catch (error) {
      console.error('Error creating case:', error)
      toast.error(error.response?.data?.message || 'Failed to create case')
    } finally {
      setLoadingForm(false)
    }
  }

  // Open case creation modal
  const openCaseModal = () => {
    setShowCaseModal(true)
    fetchFormData()
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'accepted':
        return 'bg-blue-100 text-blue-800'
      case 'in_progress':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'high':
        return 'bg-orange-100 text-orange-800'
      case 'urgent':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 60) return 'bg-blue-500'
    if (progress >= 40) return 'bg-yellow-500'
    return 'bg-red-500'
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Lawyer Dashboard</h1>
              <p className="text-gray-600">Manage your cases and clients</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={openCaseModal}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <FaPlus className="mr-2" />
                New Case
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-1 bg-white rounded-lg shadow-sm border border-gray-200 p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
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
                    <p className="text-sm font-medium text-gray-600">Total Clients</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.clients}</p>
                    <p className="text-xs text-green-600">Active relationships</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FaUsers className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Monthly Earnings</p>
                    <p className="text-3xl font-bold text-gray-900">${stats.monthlyEarnings.toLocaleString()}</p>
                    <p className="text-xs text-purple-600">+12% from last month</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <FaDollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Success Rate</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.successRate}%</p>
                    <p className="text-xs text-green-600">Excellent performance</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FaGavel className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Cases & Recent Clients */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Cases */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Active Cases</h3>
                    <Link to="/lawyer/cases" className="text-blue-600 hover:text-blue-700 text-sm">
                      View All
                    </Link>
                  </div>
                </div>
                <div className="p-6">
                  {activeCases.length > 0 ? (
                    <div className="space-y-4">
                      {activeCases.map((case_) => (
                        <div key={case_._id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-gray-900">{case_.title}</h4>
                            <div className="flex space-x-2">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(case_.status)}`}>
                                {case_.status.replace('_', ' ')}
                              </span>
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(case_.priority)}`}>
                                {case_.priority}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">Client: {case_.clientId?.name || 'Unknown'}</p>
                          <p className="text-sm text-gray-600 mb-3">Category: {case_.caseType}</p>
                          <div className="mb-3">
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                              <span>Progress</span>
                              <span>{case_.getProgress ? case_.getProgress() : 0}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${getProgressColor(case_.getProgress ? case_.getProgress() : 0)}`}
                                style={{ width: `${case_.getProgress ? case_.getProgress() : 0}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="flex justify-between items-center text-xs text-gray-500">
                            <span>Created: {new Date(case_.createdAt).toLocaleDateString()}</span>
                            <span>Updated: {new Date(case_.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FaFileAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No active cases</p>
                                             <button
                         onClick={openCaseModal}
                         className="text-blue-600 hover:text-blue-700 text-sm"
                       >
                         Create your first case
                       </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Clients */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Clients</h3>
                    <Link to="/clients" className="text-blue-600 hover:text-blue-700 text-sm">
                      View All
                    </Link>
                  </div>
                </div>
                <div className="p-6">
                  {recentClients.length > 0 ? (
                    <div className="space-y-4">
                      {recentClients.map((client) => (
                        <div key={client.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                          <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                              <FaUsers className="h-6 w-6 text-gray-600" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{client.name}</h4>
                            <p className="text-sm text-gray-600">{client.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-xs text-gray-600">{client.cases} cases</span>
                              <span className="text-xs text-gray-500">•</span>
                              <span className="text-xs text-gray-600">Last: {client.lastContact}</span>
                            </div>
                          </div>
                          <div className="flex-shrink-0">
                            <div className="flex space-x-2">
                              <button className="p-1 text-blue-600 hover:text-blue-700">
                                <FaPhone className="h-4 w-4" />
                              </button>
                              <button className="p-1 text-green-600 hover:text-green-700">
                                <FaVideo className="h-4 w-4" />
                              </button>
                              <button className="p-1 text-purple-600 hover:text-purple-700">
                                <FaComments className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FaUsers className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No clients yet</p>
                      <p className="text-gray-400 text-sm">Clients will appear here when you accept cases</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Upcoming Hearings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Upcoming Hearings</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      Next {upcomingHearings.length > 0 ? upcomingHearings.length : 0} hearings
                    </span>
                    <Link to="/lawyer/schedule" className="text-blue-600 hover:text-blue-700 text-sm">
                      View Schedule
                    </Link>
                  </div>
                </div>
              </div>
              <div className="p-6">
                {upcomingHearings.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingHearings.map((hearing) => {
                      const hearingDate = new Date(hearing.date);
                      const today = new Date();
                      const daysUntil = Math.ceil((hearingDate - today) / (1000 * 60 * 60 * 24));
                      
                      return (
                        <div key={hearing._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <FaCalendarAlt className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {hearing.caseId?.title || hearing.title || 'Case Title'}
                                </h4>
                                <p className="text-sm text-gray-600">{hearing.type}</p>
                              </div>
                            </div>
                            <div className="flex flex-col items-end space-y-1">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(hearing.priority || 'medium')}`}>
                                {hearing.priority || 'medium'}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                daysUntil <= 1 ? 'bg-red-100 text-red-800' :
                                daysUntil <= 3 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {daysUntil === 0 ? 'Today' :
                                 daysUntil === 1 ? 'Tomorrow' :
                                 `${daysUntil} days`}
                              </span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center space-x-2">
                              <FaBuilding className="h-4 w-4 text-gray-400" />
                              <span className="text-gray-600">
                                {hearing.court?.name || 'Court not specified'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <FaMapMarkerAlt className="h-4 w-4 text-gray-400" />
                              <span className="text-gray-600">
                                {hearing.courtroom || 'Room not specified'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span className="font-medium">
                                  {hearingDate.toLocaleDateString('en-US', { 
                                    weekday: 'short', 
                                    month: 'short', 
                                    day: 'numeric' 
                                  })}
                                </span>
                                <span className="text-gray-500">at</span>
                                <span className="font-medium">{hearing.time}</span>
                              </div>
                              <div className="flex space-x-2">
                                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                  View Case
                                </button>
                                <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                                  Add Note
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FaCalendarAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No upcoming hearings</h4>
                    <p className="text-gray-500 mb-4">You don't have any hearings scheduled in the next 30 days</p>
                    <div className="flex justify-center space-x-3">
                      <button
                        onClick={openCaseModal}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        <FaPlus className="h-4 w-4 mr-2" />
                        Create Case
                      </button>
                      <Link
                        to="/lawyer/schedule"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                      >
                        <FaCalendarAlt className="h-4 w-4 mr-2" />
                        View Schedule
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Other tabs */}
        {activeTab !== 'overview' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{tabs.find(t => t.id === activeTab)?.name}</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-500">{tabs.find(t => t.id === activeTab)?.name} interface coming soon...</p>
            </div>
          </div>
        )}

        {/* Case Creation Modal */}
        {showCaseModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Create New Case</h2>
                  <button
                    onClick={() => setShowCaseModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {loadingForm ? (
                <div className="p-6 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-gray-600">Loading form data...</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitCase} className="p-6 space-y-6">
                {/* Case Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Case Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={caseFormData.title}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.title ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter a descriptive title for your case"
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.title}</p>
                  )}
                </div>

                {/* Client Selection */}
                <div>
                  <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 mb-2">
                    Client *
                  </label>
                  <select
                    id="clientId"
                    name="clientId"
                    value={caseFormData.clientId}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.clientId ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select a client</option>
                    {Array.isArray(clients) && clients.map((client) => (
                      <option key={client._id} value={client._id}>
                        {client.name} - {client.email}
                      </option>
                    ))}
                  </select>
                  {formErrors.clientId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.clientId}</p>
                  )}
                </div>

                {/* Case Type */}
                <div>
                  <label htmlFor="caseType" className="block text-sm font-medium text-gray-700 mb-2">
                    Legal Category *
                  </label>
                  <select
                    id="caseType"
                    name="caseType"
                    value={caseFormData.caseType}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.caseType ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select a category</option>
                    <option value="Criminal Law">Criminal Law</option>
                    <option value="Civil Law">Civil Law</option>
                    <option value="Family Law">Family Law</option>
                    <option value="Corporate Law">Corporate Law</option>
                    <option value="Property Law">Property Law</option>
                    <option value="Tax Law">Tax Law</option>
                    <option value="Labor Law">Labor Law</option>
                    <option value="Immigration Law">Immigration Law</option>
                    <option value="Intellectual Property">Intellectual Property</option>
                    <option value="Environmental Law">Environmental Law</option>
                    <option value="Constitutional Law">Constitutional Law</option>
                    <option value="Banking Law">Banking Law</option>
                    <option value="Insurance Law">Insurance Law</option>
                    <option value="Consumer Protection">Consumer Protection</option>
                    <option value="Human Rights">Human Rights</option>
                  </select>
                  {formErrors.caseType && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.caseType}</p>
                  )}
                </div>

                {/* Case Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Case Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={caseFormData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.description ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Provide detailed information about your legal matter..."
                  />
                  {formErrors.description && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>
                  )}
                </div>

                {/* City and Court */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                      <FaMapMarkerAlt className="inline mr-1" />
                      City
                    </label>
                    <select
                      id="city"
                      name="city"
                      value={caseFormData.city}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a city</option>
                      {Array.isArray(cities) && cities.map((city) => (
                        <option key={city._id} value={city._id}>
                          {city.name}, {city.state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="court" className="block text-sm font-medium text-gray-700 mb-2">
                      <FaBuilding className="inline mr-1" />
                      Court (Optional)
                    </label>
                    <select
                      id="court"
                      name="court"
                      value={caseFormData.court}
                      onChange={handleInputChange}
                      disabled={!caseFormData.city}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="">Select a court</option>
                      {Array.isArray(courts) && courts.map((court) => (
                        <option key={court._id} value={court._id}>
                          {court.name} - {court.type}
                        </option>
                      ))}
                    </select>
                    {!caseFormData.city && (
                      <p className="mt-1 text-sm text-gray-500">Please select a city first</p>
                    )}
                  </div>
                </div>

                {/* Priority and Duration */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                      Priority Level
                    </label>
                    <select
                      id="priority"
                      name="priority"
                      value={caseFormData.priority}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low - No immediate deadline</option>
                      <option value="medium">Medium - Within next few weeks</option>
                      <option value="high">High - Within next few days</option>
                      <option value="urgent">Urgent - Immediate attention needed</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="estimatedDuration" className="block text-sm font-medium text-gray-700 mb-2">
                      Estimated Duration
                    </label>
                    <select
                      id="estimatedDuration"
                      name="estimatedDuration"
                      value={caseFormData.estimatedDuration}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select duration</option>
                      <option value="1-3 months">1-3 months</option>
                      <option value="3-6 months">3-6 months</option>
                      <option value="6-12 months">6-12 months</option>
                      <option value="1-2 years">1-2 years</option>
                      <option value="2+ years">2+ years</option>
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (Optional)
                  </label>
                  <input
                    type="text"
                    id="tags"
                    name="tags"
                    value={caseFormData.tags}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter tags separated by commas (e.g., urgent, complex, family)"
                  />
                </div>

                {/* Additional Notes */}
                <div>
                  <label htmlFor="clientNotes" className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="clientNotes"
                    name="clientNotes"
                    value={caseFormData.clientNotes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Any additional information or special requirements..."
                  />
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowCaseModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loadingForm}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingForm ? 'Creating...' : 'Create Case'}
                  </button>
                </div>
              </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LawyerDashboard


