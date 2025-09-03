import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import lawyersService from '../../services/lawyersService'
import { selectUser } from '../../store/slices/authSlice'

const LawyerProfileSetupPage = () => {
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [cities, setCities] = useState([])
  const [loadingCities, setLoadingCities] = useState(true)
  
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm()

  // Fetch cities on component mount
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoadingCities(true)
        const response = await lawyersService.getCities()
        if (response.data.success) {
          setCities(response.data.data || [])
        } else {
          console.error('Failed to fetch cities:', response.data.message)
        }
      } catch (error) {
        console.error('Error fetching cities:', error)
        toast.error('Failed to fetch cities')
      } finally {
        setLoadingCities(false)
      }
    }

    fetchCities()
  }, [])

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      
      console.log('Form data received:', data)
      console.log('Cities from state:', cities)
      
      // Basic validation
      if (!data.about || data.about.length < 50) {
        toast.error('Professional bio must be at least 50 characters')
        return
      }
      
      if (!data.serviceTypes || data.serviceTypes.length === 0) {
        toast.error('Please select at least one service type')
        return
      }
      
      if (!data.courtTypes || data.courtTypes.length === 0) {
        toast.error('Please select at least one court type')
        return
      }
      
      if (!data.cities || data.cities.length === 0) {
        toast.error('Please select at least one city')
        return
      }
      
      if (!data.experienceYears || data.experienceYears < 0) {
        toast.error('Please provide valid experience years')
        return
      }
      
      if (!data.barCouncilNumber || data.barCouncilNumber.length < 5) {
        toast.error('Bar council number must be at least 5 characters')
        return
      }
      
      if (!data.licenseExpiry) {
        toast.error('Please provide license expiry date')
        return
      }
      
      if (!data.consultationFee || data.consultationFee < 25) {
        toast.error('Consultation fee must be at least $25')
        return
      }
      
      if (!data.hourlyRate || data.hourlyRate < 50) {
        toast.error('Hourly rate must be at least $50')
        return
      }
      
      // Ensure arrays are properly handled for multiple select fields
      const serviceTypes = Array.isArray(data.serviceTypes) ? data.serviceTypes : [data.serviceTypes]
      const courtTypes = Array.isArray(data.courtTypes) ? data.courtTypes : [data.courtTypes]
      const cities = Array.isArray(data.cities) ? data.cities : [data.cities]
      
      console.log('Processed arrays:', { serviceTypes, courtTypes, cities })
      
      // Map form data to backend model structure
      const profileData = {
        about: data.about,
        serviceTypes: serviceTypes,
        courtTypes: courtTypes,
        cities: [], // Will be populated with city IDs from the cities API
        experienceYears: parseInt(data.experienceYears) || 0,
        fees: {
          consultationFee: parseInt(data.consultationFee),
          hourlyRate: parseInt(data.hourlyRate),
          currency: 'USD'
        },
        barCouncilNumber: data.barCouncilNumber,
        licenseExpiry: new Date(data.licenseExpiry),
        availability: {
          isAvailable: true,
          workingHours: {
            start: '09:00',
            end: '17:00'
          },
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        },
        languages: ['English'], // Default
        education: [{
          degree: 'Law Degree',
          institution: data.education,
          year: new Date().getFullYear(),
          field: 'Law'
        }]
      }

      console.log('Mapped profile data:', profileData)

      // Get city IDs for the selected cities
      try {
        // Use cities from state instead of making another API call
        if (cities.length === 0) {
          toast.error('Cities not loaded. Please refresh the page.')
          return
        }
        
        // Map selected city names to city IDs
        const selectedCityIds = cities
          .filter(city => data.cities.includes(city.name))
          .map(city => city._id)
        
        console.log('Selected city IDs:', selectedCityIds)
        
        if (selectedCityIds.length === 0) {
          toast.error('Please select valid cities for your practice')
          return
        }
        
        profileData.cities = selectedCityIds
      } catch (error) {
        console.error('Error mapping cities:', error)
        toast.error('Failed to map cities. Please try again.')
        return
      }

      // Create the lawyer profile
      console.log('Sending profile data to backend:', profileData)
      const response = await lawyersService.createProfile(profileData)
      
      console.log('Backend response:', response)
      
      if (response.data.success) {
        toast.success('Profile created successfully!')
        navigate('/lawyer/dashboard')
      } else {
        toast.error(response.data.message || 'Failed to create profile')
      }
    } catch (error) {
      console.error('Error creating lawyer profile:', error)
      console.error('Error details:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to create profile. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Complete Your Lawyer Profile</h1>
          <p className="text-gray-600">Provide additional information to start accepting clients</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label htmlFor="about" className="block text-sm font-medium text-gray-700">
                Professional Bio
              </label>
              <textarea
                {...register('about', { 
                  required: 'Please provide a professional bio',
                  minLength: { value: 50, message: 'Bio must be at least 50 characters' }
                })}
                rows={4}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Tell potential clients about your background, experience, and approach to law..."
              />
              {errors.about && (
                <p className="mt-2 text-sm text-red-600">{errors.about.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="serviceTypes" className="block text-sm font-medium text-gray-700">
                Areas of Specialization
              </label>
              <select
                {...register('serviceTypes', { 
                  required: 'Please select your specialization',
                  validate: value => Array.isArray(value) && value.length > 0 || 'Please select at least one specialization'
                })}
                multiple
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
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
              {errors.serviceTypes && (
                <p className="mt-2 text-sm text-red-600">{errors.serviceTypes.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="experienceYears" className="block text-sm font-medium text-gray-700">
                Years of Experience
              </label>
              <input
                {...register('experienceYears', { 
                  required: 'Please provide your years of experience',
                  min: { value: 0, message: 'Experience cannot be negative' },
                  max: { value: 70, message: 'Experience cannot exceed 70 years' }
                })}
                type="number"
                min="0"
                max="70"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 5"
              />
              {errors.experienceYears && (
                <p className="mt-2 text-sm text-red-600">{errors.experienceYears.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="education" className="block text-sm font-medium text-gray-700">
                Education
              </label>
              <textarea
                {...register('education', { required: 'Please provide your education details' })}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Law school, degree, certifications..."
              />
              {errors.education && (
                <p className="mt-2 text-sm text-red-600">{errors.education.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700">
                Hourly Rate ($)
              </label>
              <input
                {...register('hourlyRate', { 
                  required: 'Please provide your hourly rate',
                  min: { value: 50, message: 'Minimum rate is $50' }
                })}
                type="number"
                min="50"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 250"
              />
              {errors.hourlyRate && (
                <p className="mt-2 text-sm text-red-600">{errors.hourlyRate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="courtTypes" className="block text-sm font-medium text-gray-700">
                Court Types
              </label>
              <select
                {...register('courtTypes', { 
                  required: 'Please select court types',
                  validate: value => Array.isArray(value) && value.length > 0 || 'Please select at least one court type'
                })}
                multiple
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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
              <label htmlFor="cities" className="block text-sm font-medium text-gray-700">
                Practice Cities
              </label>
              <select
                {...register('cities', { 
                  required: 'Please select at least one city',
                  validate: value => Array.isArray(value) && value.length > 0 || 'Please select at least one city'
                })}
                multiple
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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
              <label htmlFor="barCouncilNumber" className="block text-sm font-medium text-gray-700">
                Bar Council Number
              </label>
              <input
                {...register('barCouncilNumber', { required: 'Please provide your bar council number' })}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., BC123456"
              />
              {errors.barCouncilNumber && (
                <p className="mt-2 text-sm text-red-600">{errors.barCouncilNumber.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="licenseExpiry" className="block text-sm font-medium text-gray-700">
                License Expiry Date
              </label>
              <input
                {...register('licenseExpiry', { required: 'Please provide your license expiry date' })}
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.licenseExpiry && (
                <p className="mt-2 text-sm text-red-600">{errors.licenseExpiry.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="consultationFee" className="block text-sm font-medium text-gray-700">
                Consultation Fee ($)
              </label>
              <input
                {...register('consultationFee', { 
                  required: 'Please provide your consultation fee',
                  min: { value: 25, message: 'Minimum consultation fee is $25' }
                })}
                type="number"
                min="25"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 100"
              />
              {errors.consultationFee && (
                <p className="mt-2 text-sm text-red-600">{errors.consultationFee.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="availability" className="block text-sm font-medium text-gray-700">
                Availability
              </label>
              <textarea
                {...register('availability')}
                rows={2}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Monday-Friday 9AM-6PM, weekends by appointment..."
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : 'Complete Setup'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LawyerProfileSetupPage




