import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { FaArrowLeft } from 'react-icons/fa'
import toast from 'react-hot-toast'
import casesService from '../../services/casesService'
import api from '../../services/api'

const CreateCasePage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [cities, setCities] = useState([])
  const [courts, setCourts] = useState([])
  const [selectedCity, setSelectedCity] = useState('')
  const [courtTypes, setCourtTypes] = useState([])
  const [clients, setClients] = useState([])
  const [userRole, setUserRole] = useState('')
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue
  } = useForm()

  // Watch for city changes to fetch courts
  const watchedCity = watch('city')

  // Fetch cities and court types on component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Get user role from localStorage or auth context
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        setUserRole(user.role || 'client')

        // Fetch cities
        const citiesResponse = await api.get('/cities')
        setCities(citiesResponse.data.data || [])

        // Fetch court types
        const courtTypesResponse = await api.get('/courts/types/list')
        setCourtTypes(courtTypesResponse.data.data || [])

        // If user is lawyer, fetch clients
        if (user.role === 'lawyer') {
          try {
            const clientsResponse = await api.get('/users?role=client')
            setClients(clientsResponse.data.data || [])
          } catch (error) {
            console.error('Error fetching clients:', error)
          }
        }
      } catch (error) {
        console.error('Error fetching initial data:', error)
        toast.error('Failed to load form data')
      }
    }

    fetchInitialData()
  }, [])

  // Fetch courts when city changes
  useEffect(() => {
    const fetchCourts = async () => {
      if (watchedCity) {
        try {
          const response = await api.get(`/courts?city=${watchedCity}`)
          setCourts(response.data.data || [])
        } catch (error) {
          console.error('Error fetching courts:', error)
          setCourts([])
        }
      } else {
        setCourts([])
      }
    }

    fetchCourts()
  }, [watchedCity])

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      
      // Transform data for API
      const caseData = {
        title: data.title,
        description: data.description,
        caseType: data.category,
        priority: data.urgency,
        court: data.court || null,
        estimatedDuration: data.estimatedDuration,
        estimatedCost: data.budget ? {
          min: parseInt(data.budget.split('_')[0]),
          max: parseInt(data.budget.split('_')[1]),
          currency: 'PKR'
        } : null,
        clientNotes: data.additionalNotes || '',
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()) : []
      }

      // Add clientId for lawyers
      if (userRole === 'lawyer' && data.clientId) {
        caseData.clientId = data.clientId
      }

      await casesService.createCase(caseData)
      toast.success('Case created successfully!')
      navigate('/cases')
    } catch (error) {
      console.error('Error creating case:', error)
      toast.error(error.response?.data?.message || 'Failed to create case')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link to="/cases" className="flex items-center text-blue-600 hover:text-blue-500 mb-4">
            <FaArrowLeft className="mr-2" />
            Back to Cases
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Create New Case</h1>
          <p className="text-gray-600">Provide details about your legal matter</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Case Title
              </label>
              <input
                {...register('title', { required: 'Case title is required' })}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter a descriptive title for your case"
              />
              {errors.title && (
                <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {userRole === 'lawyer' && (
              <div>
                <label htmlFor="clientId" className="block text-sm font-medium text-gray-700">
                  Client
                </label>
                <select
                  {...register('clientId', { required: 'Please select a client' })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client._id} value={client._id}>
                      {client.name} - {client.email}
                    </option>
                  ))}
                </select>
                {errors.clientId && (
                  <p className="mt-2 text-sm text-red-600">{errors.clientId.message}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                Legal Category
              </label>
              <select
                {...register('category', { required: 'Please select a category' })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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
              {errors.category && (
                <p className="mt-2 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Case Description
              </label>
              <textarea
                {...register('description', { 
                  required: 'Case description is required',
                  minLength: {
                    value: 50,
                    message: 'Description must be at least 50 characters'
                  }
                })}
                rows={6}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Provide detailed information about your legal matter, including relevant facts, timeline, and what outcome you're seeking..."
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                  City
                </label>
                <select
                  {...register('city')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a city</option>
                  {cities.map((city) => (
                    <option key={city._id} value={city._id}>
                      {city.name}, {city.state}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="court" className="block text-sm font-medium text-gray-700">
                  Court (Optional)
                </label>
                <select
                  {...register('court')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={!watchedCity}
                >
                  <option value="">Select a court</option>
                  {courts.map((court) => (
                    <option key={court._id} value={court._id}>
                      {court.name} - {court.type}
                    </option>
                  ))}
                </select>
                {!watchedCity && (
                  <p className="mt-1 text-sm text-gray-500">Please select a city first</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="urgency" className="block text-sm font-medium text-gray-700">
                  Urgency Level
                </label>
                <select
                  {...register('urgency', { required: 'Please select urgency level' })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select urgency level</option>
                  <option value="low">Low - No immediate deadline</option>
                  <option value="medium">Medium - Within next few weeks</option>
                  <option value="high">High - Within next few days</option>
                  <option value="urgent">Urgent - Immediate attention needed</option>
                </select>
                {errors.urgency && (
                  <p className="mt-2 text-sm text-red-600">{errors.urgency.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="estimatedDuration" className="block text-sm font-medium text-gray-700">
                  Estimated Duration
                </label>
                <select
                  {...register('estimatedDuration')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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

            <div>
              <label htmlFor="budget" className="block text-sm font-medium text-gray-700">
                Budget Range (Optional)
              </label>
              <select
                {...register('budget')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select budget range</option>
                <option value="10000_50000">Rs. 10,000 - Rs. 50,000</option>
                <option value="50000_100000">Rs. 50,000 - Rs. 100,000</option>
                <option value="100000_250000">Rs. 100,000 - Rs. 250,000</option>
                <option value="250000_500000">Rs. 250,000 - Rs. 500,000</option>
                <option value="500000_1000000">Rs. 500,000 - Rs. 1,000,000</option>
                <option value="1000000_5000000">Rs. 1,000,000+</option>
              </select>
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
                Tags (Optional)
              </label>
              <input
                {...register('tags')}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter tags separated by commas (e.g., urgent, complex, family)"
              />
            </div>

            <div>
              <label htmlFor="additionalNotes" className="block text-sm font-medium text-gray-700">
                Additional Notes (Optional)
              </label>
              <textarea
                {...register('additionalNotes')}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any additional information or special requirements..."
              />
            </div>

            <div className="flex justify-end space-x-4">
              <Link
                to="/cases"
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting || loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting || loading ? 'Creating...' : 'Create Case'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateCasePage




