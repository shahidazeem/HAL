import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice'
import { FaSearch, FaStar, FaMapMarkerAlt, FaClock, FaBriefcase, FaUser, FaBuilding, FaFileAlt, FaChevronLeft, FaChevronRight, FaQuoteLeft, FaLinkedin, FaFacebook, FaTwitter, FaInstagram, FaComments } from 'react-icons/fa'
import { toast } from 'react-hot-toast'
import lawyersService from '../services/lawyersService'

const HomePage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectUser)

  // State for search functionality
  const [searchData, setSearchData] = useState({
    lawyerName: '',
    specialty: '',
    city: '',
    courtType: ''
  })

  // State for carousel
  const [currentSlide, setCurrentSlide] = useState(0)

  // State for real lawyers data
  const [featuredLawyers, setFeaturedLawyers] = useState([])
  const [allLawyers, setAllLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Mock data for testimonials
  const testimonials = [
    {
      id: 1,
      name: 'Jane D.',
      caseType: 'Divorce Settlement',
      rating: 5,
      text: 'LegalConnect helped me find the perfect lawyer for my divorce case. The process was smooth and I got excellent results.',
      image: '/api/placeholder/60/60'
    },
    {
      id: 2,
      name: 'Robert M.',
      caseType: 'Business Contract',
      rating: 5,
      text: 'Found a great corporate lawyer through LegalConnect. Professional, responsive, and got my business contract sorted quickly.',
      image: '/api/placeholder/60/60'
    },
    {
      id: 3,
      name: 'Maria S.',
      caseType: 'Immigration Case',
      rating: 5,
      text: 'The immigration lawyer I found here was amazing. Helped me navigate the complex process with patience and expertise.',
      image: '/api/placeholder/60/60'
    }
  ]

  // Legal specialties and cities - will be fetched from database
  const [legalSpecialties, setLegalSpecialties] = useState([])
  const [cities, setCities] = useState([])

  // Court types for dropdown
  const courtTypes = [
    'Federal Court',
    'State Court',
    'District Court',
    'Appellate Court',
    'Supreme Court',
    'Family Court',
    'Criminal Court',
    'Civil Court'
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchData.lawyerName && !searchData.specialty && !searchData.city && !searchData.courtType) {
      toast.error('Please enter at least one search criteria')
      return
    }
    
    // Navigate to lawyers page with search parameters
    const params = new URLSearchParams()
    if (searchData.lawyerName) params.append('search', searchData.lawyerName)
    if (searchData.specialty) params.append('serviceType', searchData.specialty)
    if (searchData.city) params.append('city', searchData.city)
    if (searchData.courtType) params.append('courtType', searchData.courtType)
    
    navigate(`/lawyers?${params.toString()}`)
  }

  const handleInputChange = (field, value) => {
    setSearchData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % 3)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + 3) % 3)
  }

  const handleLawyerAction = (action, lawyerId) => {
    console.log('Lawyer action:', action, 'Lawyer ID:', lawyerId)
    
    if (action === 'view') {
      // View profile doesn't require authentication
      navigate(`/lawyers/${lawyerId}`)
    } else if (action === 'chat') {
      if (!isAuthenticated) {
        toast.error('Please sign in to continue')
        navigate('/login')
        return
      }
      navigate(`/chat/${lawyerId}`)
    }
  }

  const handleFloatingChat = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to start chatting')
      navigate('/chat')
      return
    }
    navigate('/chat')
  }

  // Fetch lawyers from database
  const fetchLawyers = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch all lawyers
      const response = await lawyersService.getLawyers()
      const lawyers = response.data.data?.lawyers || []
      console.log('===========================================')
      console.log(lawyers)
      console.log('===========================================')
      
      // Set all lawyers
      console.log('HomePage - All lawyers data:', lawyers)
      setAllLawyers(lawyers)
      
      // Get top 6 lawyers for featured section (sorted by rating and experience)
      const sortedLawyers = lawyers
        .sort((a, b) => {
          // Sort by rating first, then by experience
          const ratingA = a.rating?.average || 0
          const ratingB = b.rating?.average || 0
          const experienceA = a.experienceYears || 0
          const experienceB = b.experienceYears || 0
          
          if (ratingB !== ratingA) {
            return ratingB - ratingA
          }
          return experienceB - experienceA
        })
        .slice(0, 6)
      
      setFeaturedLawyers(sortedLawyers)
      
    } catch (error) {
      console.error('Error fetching lawyers:', error)
      setError('Failed to load lawyers')
      toast.error('Failed to load lawyers')
    } finally {
      setLoading(false)
    }
  }

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3)
    }, 5000) // Change slide every 5 seconds

    return () => clearInterval(interval)
  }, [])

  // Fetch lawyers on component mount
  useEffect(() => {
    fetchLawyers()
  }, [])

  // Fetch cities and specialties from database
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const response = await lawyersService.getOptions()
        const { cities: citiesData, serviceTypes } = response.data.data
        
        // Format cities for dropdown (show name, state, country)
        const formattedCities = citiesData.map(city => 
          `${city.name}, ${city.state}, ${city.country}`
        )
        
        setCities(formattedCities)
        setLegalSpecialties(serviceTypes)
      } catch (error) {
        console.error('Error fetching options:', error)
        // Fallback to default data if API fails
        setCities([
          'Karachi, Sindh, Pakistan',
          'Lahore, Punjab, Pakistan',
          'Islamabad, Federal Territory, Pakistan',
          'Faisalabad, Punjab, Pakistan',
          'Rawalpindi, Punjab, Pakistan'
        ])
        setLegalSpecialties([
          'Criminal Law',
          'Civil Law',
          'Family Law',
          'Corporate Law',
          'Property Law'
        ])
      }
    }
    
    fetchOptions()
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-blue-700 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Trusted by Thousands of Clients
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                Join our community of satisfied clients who found their perfect legal match
              </p>
              <div className="flex space-x-4">
                <Link
                  to="/lawyers"
                  className="bg-white text-blue-600 px-6 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors"
                >
                  Find Your Lawyer
                </Link>
                <Link
                  to="/how-it-works"
                  className="border-2 border-white text-white px-6 py-3 rounded-md font-medium hover:bg-white hover:text-blue-600 transition-colors"
                >
                  Learn More
                </Link>
              </div>
            </div>
            <div className="relative">
              {/* Slider Content */}
              <div className="bg-white/10 rounded-lg p-8 backdrop-blur-sm min-h-[300px]">
                <div className="relative w-full h-64 bg-white/20 rounded-lg flex items-center justify-center overflow-hidden">
                  {/* Slide 1 */}
                  <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                    currentSlide === 0 ? 'opacity-100' : 'opacity-0'
                  }`}>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-white/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <FaBuilding className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-white/80 text-lg font-medium">Legal Services</p>
                      <p className="text-white/60 text-sm mt-2">Professional legal assistance</p>
                    </div>
                  </div>
                  
                  {/* Slide 2 */}
                  <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                    currentSlide === 1 ? 'opacity-100' : 'opacity-0'
                  }`}>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-white/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <FaUser className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-white/80 text-lg font-medium">Expert Lawyers</p>
                      <p className="text-white/60 text-sm mt-2">Qualified legal professionals</p>
                    </div>
                  </div>
                  
                  {/* Slide 3 */}
                  <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                    currentSlide === 2 ? 'opacity-100' : 'opacity-0'
                  }`}>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-white/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <FaBriefcase className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-white/80 text-lg font-medium">Case Management</p>
                      <p className="text-white/60 text-sm mt-2">Efficient case handling</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Carousel Controls */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 rounded-full p-3 transition-colors z-10"
              >
                <FaChevronLeft className="w-4 h-4 text-white" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 rounded-full p-3 transition-colors z-10"
              >
                <FaChevronRight className="w-4 h-4 text-white" />
              </button>
              
              {/* Carousel Dots */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-3">
                {[0, 1, 2].map((index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      currentSlide === index ? 'bg-white scale-110' : 'bg-white/50 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Auto-slide effect */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20">
          <div 
            className="h-full bg-white transition-all duration-5000 ease-linear"
            style={{ width: `${((currentSlide + 1) / 3) * 100}%` }}
          />
        </div>
      </section>

      {/* Search Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Find the Right Lawyer for Your Case
            </h2>
            <p className="text-lg text-gray-600">
              Search by name, specialty, location, or court type to find the perfect legal professional
            </p>
          </div>

          <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Lawyer Name */}
              <div className="relative">
                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                              <input
                type="text"
                placeholder="Lawyer name"
                value={searchData.lawyerName}
                onChange={(e) => handleInputChange('lawyerName', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              </div>

              {/* Legal Specialty */}
              <div className="relative">
                <FaBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={searchData.specialty}
                  onChange={(e) => handleInputChange('specialty', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">Legal specialty</option>
                  {legalSpecialties.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
                <FaChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 rotate-90" />
              </div>

              {/* City */}
              <div className="relative">
                <FaMapMarkerAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={searchData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">City</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <FaChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 rotate-90" />
              </div>

              {/* Court Type */}
              <div className="relative">
                <FaFileAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={searchData.courtType}
                  onChange={(e) => handleInputChange('courtType', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">Court type</option>
                  {courtTypes.map((courtType) => (
                    <option key={courtType} value={courtType}>
                      {courtType}
                    </option>
                  ))}
                </select>
                <FaChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 rotate-90" />
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-md font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
              >
                <FaSearch className="w-4 h-4 mr-2" />
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Lawyers Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Lawyers</h2>
            <p className="text-lg text-gray-600">
              Meet our top-rated legal professionals ready to help with your case
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading featured lawyers...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={fetchLawyers}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : featuredLawyers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No featured lawyers available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredLawyers.slice(0, 3).map((lawyer) => (
                <div key={lawyer._id || lawyer.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gray-200 rounded-full mr-3 flex items-center justify-center">
                        <FaUser className="w-6 h-6 text-gray-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{lawyer.userId?.name || 'Lawyer Name'}</h3>
                        <p className="text-sm text-gray-600">{lawyer.serviceTypes?.[0] || 'Legal Services'}</p>
                      </div>
                    </div>
                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                      {lawyer.rating?.average >= 4.8 ? 'Top Rated' : lawyer.experienceYears >= 15 ? 'Expert' : 'Featured'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <FaMapMarkerAlt className="w-4 h-4 mr-2" />
                      {lawyer.cities?.[0]?.name || 'Location'}, {lawyer.cities?.[0]?.state || 'State'}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaStar className="w-4 h-4 mr-2 text-yellow-400" />
                      {lawyer.rating?.average?.toFixed(1) || '0.0'} ({lawyer.rating?.count || 0} reviews)
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaClock className="w-4 h-4 mr-2" />
                      Responds in {lawyer.availability?.isAvailable ? '< 2h' : '< 24h'}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaBriefcase className="w-4 h-4 mr-2" />
                      {lawyer.experienceYears || 0} years experience
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleLawyerAction('view', lawyer._id || lawyer.id)}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      View Profile
                    </button>
                    <button
                      onClick={() => handleLawyerAction('chat', lawyer._id || lawyer.id)}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Browse All Lawyers Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse All Lawyers</h2>
            <p className="text-lg text-gray-600">
              Discover qualified legal professionals across all practice areas
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading lawyers...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={fetchLawyers}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : allLawyers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No lawyers available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {allLawyers.slice(0, 6).map((lawyer) => (
                <div key={`browse-${lawyer._id || lawyer.id}`} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gray-200 rounded-full mr-3 flex items-center justify-center">
                        <FaUser className="w-6 h-6 text-gray-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{lawyer.userId?.name || 'Lawyer Name'}</h3>
                        <p className="text-sm text-gray-600">{lawyer.serviceTypes?.[0] || 'Legal Services'}</p>
                      </div>
                    </div>
                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                      {lawyer.rating?.average >= 4.8 ? 'Top Rated' : lawyer.experienceYears >= 15 ? 'Expert' : 'Featured'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <FaMapMarkerAlt className="w-4 h-4 mr-2" />
                      {lawyer.cities?.[0]?.name || 'Location'}, {lawyer.cities?.[0]?.state || 'State'}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaStar className="w-4 h-4 mr-2 text-yellow-400" />
                      {lawyer.rating?.average?.toFixed(1) || '0.0'} ({lawyer.rating?.count || 0} reviews)
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaClock className="w-4 h-4 mr-2" />
                      Responds in {lawyer.availability?.isAvailable ? '< 2h' : '< 24h'}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaBriefcase className="w-4 h-4 mr-2" />
                      {lawyer.experienceYears || 0} years experience
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium text-gray-900">${lawyer.fees?.hourlyRate || 0}/hr</span>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleLawyerAction('view', lawyer._id || lawyer.id)}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      View Profile
                    </button>
                    <button
                      onClick={() => handleLawyerAction('chat', lawyer._id || lawyer.id)}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && allLawyers.length > 6 && (
            <div className="text-center">
              <Link
                to="/lawyers"
                className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 transition-colors"
              >
                View All Lawyers
                <FaChevronRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What Our Clients Say</h2>
            <p className="text-lg text-gray-600">
              Real stories from clients who found their perfect legal match
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-white rounded-lg shadow-md p-6 relative">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="w-4 h-4 text-yellow-400" />
                  ))}
                </div>
                
                <div className="mb-4">
                  <FaQuoteLeft className="w-8 h-8 text-blue-600 mb-2" />
                  <p className="text-gray-700 italic">"{testimonial.text}"</p>
                </div>

                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mr-3 flex items-center justify-center">
                    <FaUser className="w-6 h-6 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-600">{testimonial.caseType}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Floating Chat Button */}
      <button
        onClick={handleFloatingChat}
        className="fixed bottom-6 right-6 bg-blue-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-blue-700 transition-colors flex items-center justify-center z-50"
        title="Start Chat"
      >
        <FaComments className="w-6 h-6" />
      </button>
    </div>
  )
}

export default HomePage
