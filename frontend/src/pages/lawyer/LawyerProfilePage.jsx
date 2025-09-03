import React, { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { 
  FaUserTie, FaCamera, FaUpload, FaTrash, FaEdit, FaSave, FaTimes,
  FaFileAlt, FaDownload, FaEye, FaMapMarkerAlt, FaStar, FaBriefcase
} from 'react-icons/fa'
import { toast } from 'react-hot-toast'
import { selectUser } from '../../store/slices/authSlice'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import lawyersService from '../../services/lawyersService'

const LawyerProfilePage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const fileInputRef = useRef(null)
  const documentInputRef = useRef(null)
  
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [selectedDocuments, setSelectedDocuments] = useState([])
  const [showImagePreview, setShowImagePreview] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [cities, setCities] = useState([])
  const [loadingCities, setLoadingCities] = useState(true)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = useForm()

  // Mock profile data
  const [profile, setProfile] = useState({
    name: user?.name ,
    email: user?.email,
    phone: user?.phone ,
    specialization: ['Civil Law', 'Property Law'],
    experience: '8 years',
    education: 'Harvard Law School, JD',
    bio: 'Experienced lawyer specializing in civil and property law.',
    hourlyRate: 250,
    location: 'New York, NY',
    languages: ['English', 'Spanish'],
    availability: 'Monday-Friday 9AM-6PM',
    rating: 4.8,
    totalCases: 45,
    successRate: 92,
    profileImage: null,
    documents: [
      {
        id: 1,
        type: 'license',
        filename: 'bar_license.pdf',
        originalName: 'Bar License',
        size: 1024000,
        uploadedAt: '2024-01-15'
      }
    ]
  })

  // Function to delete document from backend
  const handleDocumentDelete = async (documentId) => {
    if (!documentId) {
      toast.error('Invalid document ID')
      return
    }
    
    try {
      const response = await lawyersService.deleteDocument(documentId)
      
      if (response.data.success) {
        // Remove document from local state
        setProfile(prev => ({
          ...prev,
          documents: prev.documents.filter(d => d.id !== documentId)
        }))
        toast.success('Document deleted successfully!')
      } else {
        toast.error(response.data.message || 'Failed to delete document')
      }
    } catch (error) {
      console.error('Error deleting document:', error)
      console.error('Error details:', error.response?.data)
      
      if (error.response?.status === 404) {
        toast.error('Document not found')
      } else if (error.response?.status === 401) {
        toast.error('Please log in again to continue')
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to delete this document')
      } else {
        toast.error(error.response?.data?.message || 'Failed to delete document. Please try again.')
      }
    }
  }

  // Function to upload documents to backend
  const handleDocumentUploadToBackend = async () => {
    if (selectedDocuments.length === 0) {
      toast.error('Please select documents to upload')
      return
    }
    
    setIsLoading(true)
    try {
      console.log('Uploading documents:', selectedDocuments.map(doc => doc.name))
      
      const response = await lawyersService.uploadDocuments({
        files: selectedDocuments,
        type: 'other', // Default type, can be made configurable
        description: 'Professional documents uploaded by lawyer'
      })
      
      console.log('Document upload response:', response)
      
      if (response.data.success) {
        // Add uploaded documents to profile
        const newDocuments = response.data.data.documents.map(doc => ({
          id: doc._id || Math.random().toString(36).substr(2, 9),
          type: doc.type,
          filename: doc.filename,
          originalName: doc.originalName,
          size: doc.size,
          uploadedAt: doc.uploadedAt || new Date().toISOString().split('T')[0]
        }))
        
        setProfile(prev => ({
          ...prev,
          documents: [...prev.documents, ...newDocuments]
        }))
        
        toast.success('Documents uploaded successfully!')
        setSelectedDocuments([])
      } else {
        toast.error(response.data.message || 'Failed to upload documents')
      }
    } catch (error) {
      console.error('Error uploading documents:', error)
      console.error('Error details:', error.response?.data)
      
      if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Invalid document files')
      } else if (error.response?.status === 401) {
        toast.error('Please log in again to continue')
      } else if (error.response?.status === 413) {
        toast.error('Document files are too large')
      } else if (error.response?.status >= 500) {
        toast.error('Server error. Please try again later.')
      } else {
        toast.error(error.response?.data?.message || 'Failed to upload documents. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Function to fetch cities from backend
  const fetchCities = async () => {
    try {
      setLoadingCities(true)
      const response = await lawyersService.getCities()
      if (response.data.success) {
        setCities(response.data.data || [])
      } else {
        console.error('Failed to fetch cities:', response.data.message)
        toast.error('Failed to fetch cities')
      }
    } catch (error) {
      console.error('Error fetching cities:', error)
      toast.error('Failed to fetch cities')
    } finally {
      setLoadingCities(false)
    }
  }

  // Function to fetch existing profile data
  const fetchProfileData = async () => {
    if (!user) return
    
    try {
      setIsLoading(true)
      // Try to get existing profile data
      const response = await lawyersService.getDashboardStats()
      
      if (response.data.success && response.data.data.profile) {
        const existingProfile = response.data.data.profile
        
        // Update profile state with real data
        setProfile(prev => ({
          ...prev,
          ...existingProfile,
          // Map backend fields to frontend fields
          specialization: existingProfile.serviceTypes || prev.specialization,
          experience: existingProfile.experienceYears ? `${existingProfile.experienceYears} years` : prev.experience,
          bio: existingProfile.about || prev.bio,
          hourlyRate: existingProfile.fees?.hourlyRate || prev.hourlyRate,
          location: existingProfile.cities?.map(city => city.name).join(', ') || prev.location,
          languages: existingProfile.languages || prev.languages,
          availability: existingProfile.availability?.workingDays?.join(', ') + ' ' + 
                       existingProfile.availability?.workingHours?.start + '-' + 
                       existingProfile.availability?.workingHours?.end || prev.availability,
          rating: existingProfile.rating?.average || prev.rating,
          totalCases: existingProfile.totalCases || prev.totalCases,
          successRate: existingProfile.successRate || prev.successRate,
          isApproved: existingProfile.isApproved || false
        }))
        
        // Update form values
        setValue('name', user.name)
        setValue('email', user.email)
        setValue('phone', user.phone)
        setValue('specialization', existingProfile.serviceTypes || prev.specialization)
        setValue('experience', existingProfile.experienceYears || 0)
        setValue('education', existingProfile.education?.[0]?.institution || prev.education)
        setValue('bio', existingProfile.about || prev.bio)
        setValue('hourlyRate', existingProfile.fees?.hourlyRate || prev.hourlyRate)
        setValue('consultationFee', existingProfile.fees?.consultationFee || 100)
        setValue('location', existingProfile.cities?.map(city => city.name).join(', ') || prev.location)
        setValue('cities', existingProfile.cities?.map(city => city.name) || [])
        setValue('courtTypes', existingProfile.courtTypes || ['District Court'])
        setValue('barCouncilNumber', existingProfile.barCouncilNumber || '')
        setValue('licenseExpiry', existingProfile.licenseExpiry ? new Date(existingProfile.licenseExpiry).toISOString().split('T')[0] : '')
        setValue('languages', existingProfile.languages || prev.languages)
        setValue('availability', existingProfile.availability?.workingDays?.join(', ') + ' ' + 
                 existingProfile.availability?.workingHours?.start + '-' + 
                 existingProfile.availability?.workingHours?.end || prev.availability)
      }
    } catch (error) {
      console.error('Error fetching profile data:', error)
      // If no profile exists, that's fine - user will create one
      console.log('No existing profile found, user will create new one')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      // Set basic user info
      setValue('name', user.name)
      setValue('email', user.email)
      setValue('phone', user.phone)
      
      // Fetch cities and existing profile data
      fetchCities()
      fetchProfileData()
    }
  }, [user, setValue])

  const handleImageUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB')
        return
      }
      setSelectedImage(file)
      setShowImagePreview(true)
    }
  }

  const handleDocumentUpload = (event) => {
    const files = Array.from(event.target.files)
    
    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const maxSize = 5 * 1024 * 1024 // 5MB
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
      
      if (file.size > maxSize) {
        toast.error(`${file.name} is too large. Maximum size is 5MB.`)
        return false
      }
      
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name} is not a supported file type. Please use PDF, JPG, or PNG.`)
        return false
      }
      
      return true
    })
    
    setSelectedDocuments(prev => [...prev, ...validFiles])
  }

  const handleProfileImageSave = async () => {
    if (!selectedImage) return
    setIsLoading(true)
    
    try {
      console.log('Uploading profile image:', selectedImage.name)
      
      // Create FormData for image upload
      const formData = new FormData()
      formData.append('profileImage', selectedImage)
      
      // Add basic profile data if available
      if (profile.about) formData.append('about', profile.about)
      if (profile.serviceTypes) formData.append('serviceTypes', JSON.stringify(profile.serviceTypes))
      if (profile.courtTypes) formData.append('courtTypes', JSON.stringify(profile.courtTypes))
      if (profile.experienceYears) formData.append('experienceYears', profile.experienceYears)
      if (profile.fees) formData.append('fees', JSON.stringify(profile.fees))
      
      // Upload image using the service
      const response = await lawyersService.updateProfile({
        profileImage: selectedImage,
        about: profile.about || 'Professional lawyer profile',
        serviceTypes: profile.serviceTypes || ['Civil Law'],
        courtTypes: profile.courtTypes || ['District Court'],
        cities: profile.cities || [],
        experienceYears: profile.experienceYears || 0,
        fees: profile.fees || { consultationFee: 100, hourlyRate: 100, currency: 'USD' },
        barCouncilNumber: profile.barCouncilNumber || 'BC' + Math.random().toString(36).substr(2, 8).toUpperCase(),
        licenseExpiry: profile.licenseExpiry || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        availability: profile.availability || {
          isAvailable: true,
          workingHours: { start: '09:00', end: '17:00' },
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        },
        languages: profile.languages || ['English'],
        education: profile.education || [{
          degree: 'Law Degree',
          institution: 'Law School',
          year: new Date().getFullYear()
        }]
      })
      
      console.log('Image upload response:', response)
      
      if (response.data.success) {
        // Update local state with the uploaded image data
        const uploadedImage = response.data.data.profile.profileImage
        setProfile(prev => ({ 
          ...prev, 
          profileImage: uploadedImage ? {
            filename: uploadedImage.filename,
            originalName: uploadedImage.originalName,
            path: uploadedImage.path,
            size: uploadedImage.size,
            uploadedAt: uploadedImage.uploadedAt
          } : null
        }))
        
        toast.success('Profile image updated successfully!')
        setSelectedImage(null)
        setShowImagePreview(false)
      } else {
        toast.error(response.data.message || 'Failed to upload image')
      }
    } catch (error) {
      console.error('Error uploading profile image:', error)
      console.error('Error details:', error.response?.data)
      
      if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Invalid image file')
      } else if (error.response?.status === 401) {
        toast.error('Please log in again to continue')
      } else if (error.response?.status === 413) {
        toast.error('Image file is too large')
      } else if (error.response?.status >= 500) {
        toast.error('Server error. Please try again later.')
      } else {
        toast.error(error.response?.data?.message || 'Failed to upload image. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleProfileSave = async (data) => {
    setIsLoading(true)
    try {
      console.log('Form data received:', data)
      
      // Validate that cities are selected
      if (!data.cities || data.cities.length === 0) {
        toast.error('Please select at least one city for your practice')
        return
      }

      // Map selected city names to city IDs
      const selectedCityIds = cities
        .filter(city => data.cities.includes(city.name))
        .map(city => city._id)
      
      if (selectedCityIds.length === 0) {
        toast.error('Please select valid cities for your practice')
        return
      }

      console.log('Selected city IDs:', selectedCityIds)

      // Map form data to backend model structure
      const profileData = {
        about: data.bio || data.about || 'Professional lawyer profile',
        serviceTypes: Array.isArray(data.specialization) ? data.specialization : [data.specialization],
        courtTypes: Array.isArray(data.courtTypes) ? data.courtTypes : [data.courtTypes],
        cities: selectedCityIds, // Now properly populated with city IDs
        experienceYears: parseInt(data.experience) || 0,
        fees: {
          consultationFee: parseInt(data.consultationFee) || 100,
          hourlyRate: parseInt(data.hourlyRate) || 100,
          currency: 'USD'
        },
        barCouncilNumber: data.barCouncilNumber,
        licenseExpiry: data.licenseExpiry ? new Date(data.licenseExpiry) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        availability: {
          isAvailable: true,
          workingHours: {
            start: '09:00',
            end: '17:00'
          },
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        },
        languages: Array.isArray(data.languages) ? data.languages : [data.languages || 'English'],
        education: [{
          degree: 'Law Degree',
          institution: data.education || 'Law School',
          year: new Date().getFullYear()
        }]
      }

      console.log('Mapped profile data:', profileData)

      // Check if profile already exists (we'll need to implement this check)
      // For now, we'll try to create a new profile
      const response = await lawyersService.createProfile(profileData)
      
      console.log('Backend response:', response)
      
      if (response.data.success) {
        // Update local state with the response data
        setProfile(prev => ({ 
          ...prev, 
          ...data,
          // Update with backend response data
          ...response.data.data.profile
        }))
        setIsEditing(false)
        toast.success(response.data.message || 'Profile updated successfully!')
      } else {
        toast.error(response.data.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating lawyer profile:', error)
      console.error('Error details:', error.response?.data)
      
      if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Invalid data provided')
      } else if (error.response?.status === 401) {
        toast.error('Please log in again to continue')
        // Optionally redirect to login
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to update this profile')
      } else if (error.response?.status >= 500) {
        toast.error('Server error. Please try again later.')
      } else {
        toast.error(error.response?.data?.message || 'Failed to update profile. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: FaUserTie },
    { id: 'documents', name: 'Documents', icon: FaFileAlt }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Lawyer Profile</h1>
              <p className="text-gray-600">Manage your professional profile and documents</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/lawyer/dashboard')}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Back to Dashboard
              </button>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
                >
                  <FaEdit className="h-4 w-4" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Overview Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="p-6">
            <div className="flex items-start space-x-6">
              {/* Profile Image */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                  {profile.profileImage ? (
                    <img
                      src={profile.profileImage}
                      alt={profile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUserTie className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700"
                >
                  <FaCamera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
                    <p className="text-gray-600">{profile.specialization.join(', ')}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center space-x-1">
                        <FaMapMarkerAlt className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{profile.location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <FaStar className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm text-gray-600">{profile.rating}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <FaBriefcase className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{profile.totalCases} cases</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full text-green-600 bg-green-100">
                      Verified
                    </span>
                    <p className="text-sm text-gray-600 mt-1">Success Rate: {profile.successRate}%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSubmit(handleProfileSave)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                    <input
                      {...register('name', { required: 'Name is required' })}
                      type="text"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      {...register('email', { required: 'Email is required' })}
                      type="email"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input
                      {...register('phone', { required: 'Phone is required' })}
                      type="tel"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Location</label>
                    <input
                      {...register('location', { required: 'Location is required' })}
                      type="text"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Specialization</label>
                    <select
                      {...register('specialization', { required: 'Specialization is required' })}
                      multiple
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    >
                      <option value="Civil Law">Civil Law</option>
                      <option value="Criminal Law">Criminal Law</option>
                      <option value="Family Law">Family Law</option>
                      <option value="Property Law">Property Law</option>
                      <option value="Corporate Law">Corporate Law</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Years of Experience</label>
                    <input
                      {...register('experience', { 
                        required: 'Years of experience is required',
                        min: { value: 0, message: 'Experience cannot be negative' },
                        max: { value: 50, message: 'Experience cannot exceed 50 years' }
                      })}
                      type="number"
                      min="0"
                      max="50"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                      placeholder="e.g., 5"
                    />
                    {errors.experience && (
                      <p className="mt-2 text-sm text-red-600">{errors.experience.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Court Types</label>
                    <select
                      {...register('courtTypes', { 
                        required: 'At least one court type is required',
                        validate: value => Array.isArray(value) && value.length > 0 || 'Please select at least one court type'
                      })}
                      multiple
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    >
                      <option value="Supreme Court">Supreme Court</option>
                      <option value="High Court">High Court</option>
                      <option value="District Court">District Court</option>
                      <option value="Session Court">Session Court</option>
                      <option value="Magistrate Court">Magistrate Court</option>
                      <option value="Family Court">Family Court</option>
                      <option value="Commercial Court">Commercial Court</option>
                      <option value="Labor Court">Labor Court</option>
                      <option value="Tribunal">Tribunal</option>
                    </select>
                    {errors.courtTypes && (
                      <p className="mt-2 text-sm text-red-600">{errors.courtTypes.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Practice Cities</label>
                    <select
                      {...register('cities', { 
                        required: 'At least one city is required',
                        validate: value => Array.isArray(value) && value.length > 0 || 'Please select at least one city'
                      })}
                      multiple
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    >
                      {loadingCities ? (
                        <option value="">Loading cities...</option>
                      ) : cities.length === 0 ? (
                        <option value="">No cities available</option>
                      ) : (
                        cities.map(city => (
                          <option key={city._id} value={city.name}>
                            {city.name}
                          </option>
                        ))
                      )}
                    </select>
                    {errors.cities && (
                      <p className="mt-2 text-sm text-red-600">{errors.cities.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Bar Council Number</label>
                    <input
                      {...register('barCouncilNumber', { 
                        required: 'Bar Council Number is required',
                        minLength: { value: 5, message: 'Bar Council Number must be at least 5 characters' }
                      })}
                      type="text"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                      placeholder="e.g., BC123456"
                    />
                    {errors.barCouncilNumber && (
                      <p className="mt-2 text-sm text-red-600">{errors.barCouncilNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">License Expiry Date</label>
                    <input
                      {...register('licenseExpiry', { required: 'License expiry date is required' })}
                      type="date"
                      disabled={!isEditing}
                      min={new Date().toISOString().split('T')[0]}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    />
                    {errors.licenseExpiry && (
                      <p className="mt-2 text-sm text-red-600">{errors.licenseExpiry.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Consultation Fee ($)</label>
                    <input
                      {...register('consultationFee', { 
                        required: 'Consultation fee is required',
                        min: { value: 25, message: 'Minimum consultation fee is $25' }
                      })}
                      type="number"
                      min="25"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                      placeholder="e.g., 100"
                    />
                    {errors.consultationFee && (
                      <p className="mt-2 text-sm text-red-600">{errors.consultationFee.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Hourly Rate ($)</label>
                    <input
                      {...register('hourlyRate', { required: 'Hourly rate is required' })}
                      type="number"
                      min="50"
                      disabled={!isEditing}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Education</label>
                  <textarea
                    {...register('education', { required: 'Education is required' })}
                    rows={3}
                    disabled={!isEditing}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Professional Bio</label>
                  <textarea
                    {...register('bio', { required: 'Bio is required' })}
                    rows={4}
                    disabled={!isEditing}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                  />
                </div>

                {isEditing && (
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || isLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
                    >
                      <FaSave className="w-4 h-4" />
                      <span>{isSubmitting || isLoading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
              <div className="space-y-6">
                {/* Upload Section */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                  <div className="text-center">
                    <FaUpload className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Upload Documents</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Upload your professional documents (licenses, certificates, etc.)
                    </p>
                    <div className="mt-6">
                      <button
                        onClick={() => documentInputRef.current?.click()}
                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        Select Files
                      </button>
                      <input
                        ref={documentInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={handleDocumentUpload}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Selected Documents */}
                {selectedDocuments.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-900 mb-3">Selected Documents</h4>
                    <div className="space-y-2">
                      {selectedDocuments.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded border">
                          <div className="flex items-center space-x-3">
                            <FaFileAlt className="w-5 h-5 text-blue-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{file.name}</p>
                              <p className="text-xs text-gray-500">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedDocuments(prev => prev.filter((_, i) => i !== index))}
                            className="text-red-600 hover:text-red-800"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={handleDocumentUploadToBackend}
                        disabled={isLoading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isLoading ? 'Uploading...' : 'Upload Documents'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Existing Documents */}
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Uploaded Documents</h4>
                  <div className="space-y-3">
                    {profile.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border">
                        <div className="flex items-center space-x-3">
                          <FaFileAlt className="w-6 h-6 text-blue-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{doc.originalName}</p>
                            <p className="text-xs text-gray-500">
                              {(doc.size / 1024 / 1024).toFixed(2)} MB • Uploaded {doc.uploadedAt}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="text-blue-600 hover:text-blue-800" title="View">
                            <FaEye className="w-4 h-4" />
                          </button>
                          <button className="text-green-600 hover:text-green-800" title="Download">
                            <FaDownload className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDocumentDelete(doc.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Image Preview Modal */}
        {showImagePreview && selectedImage && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Preview Profile Image</h3>
                  <button
                    onClick={() => {
                      setShowImagePreview(false)
                      setSelectedImage(null)
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="text-center">
                  <img
                    src={URL.createObjectURL(selectedImage)}
                    alt="Preview"
                    className="mx-auto w-32 h-32 rounded-full object-cover"
                  />
                  <p className="mt-2 text-sm text-gray-600">{selectedImage.name}</p>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setShowImagePreview(false)
                      setSelectedImage(null)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProfileImageSave}
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isLoading ? 'Uploading...' : 'Save Image'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LawyerProfilePage
