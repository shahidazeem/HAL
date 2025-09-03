import React, { useState, useEffect } from 'react'
import lawyersService from '../../services/lawyersService'
import { 
  FaFilter, 
  FaTimes, 
  FaMapMarkerAlt, 
  FaStar, 
  FaDollarSign, 
  FaGraduationCap,
  FaClock,
  FaCheck,
  FaSort
} from 'react-icons/fa'

const AdvancedLawyerFilters = ({ 
  isOpen, 
  onClose, 
  filters, 
  onFiltersChange, 
  onApplyFilters,
  onResetFilters 
}) => {
  const [localFilters, setLocalFilters] = useState(filters)

  const [cities, setCities] = useState([])
  const [specializations, setSpecializations] = useState([])

  // Fetch cities and specializations from database
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const response = await lawyersService.getOptions()
        const { cities: citiesData, serviceTypes } = response.data.data
        
        // Format cities for dropdown (show name, state)
        const formattedCities = citiesData.map(city => 
          `${city.name}, ${city.state}`
        )
        
        setCities(formattedCities)
        setSpecializations(serviceTypes)
      } catch (error) {
        console.error('Error fetching options:', error)
        // Fallback to default data if API fails
        setCities([
          'Karachi, Sindh',
          'Lahore, Punjab',
          'Islamabad, Federal Territory',
          'Faisalabad, Punjab',
          'Rawalpindi, Punjab'
        ])
        setSpecializations([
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

  const experienceRanges = [
    { label: 'Any Experience', value: 'any' },
    { label: '1-5 years', value: '1-5' },
    { label: '5-10 years', value: '5-10' },
    { label: '10-15 years', value: '10-15' },
    { label: '15+ years', value: '15+' }
  ]

  const ratingRanges = [
    { label: 'Any Rating', value: 'any' },
    { label: '4.5+ stars', value: '4.5+' },
    { label: '4.0+ stars', value: '4.0+' },
    { label: '3.5+ stars', value: '3.5+' },
    { label: '3.0+ stars', value: '3.0+' }
  ]

  const priceRanges = [
    { label: 'Any Price', value: 'any' },
    { label: 'Under $100/hr', value: '0-100' },
    { label: '$100-$200/hr', value: '100-200' },
    { label: '$200-$300/hr', value: '200-300' },
    { label: '$300-$500/hr', value: '300-500' },
    { label: '$500+/hr', value: '500+' }
  ]

  const availabilityOptions = [
    { label: 'Any Availability', value: 'any' },
    { label: 'Available Now', value: 'available' },
    { label: 'Available This Week', value: 'week' },
    { label: 'Available This Month', value: 'month' }
  ]

  const sortOptions = [
    { label: 'Relevance', value: 'relevance' },
    { label: 'Rating (High to Low)', value: 'rating-desc' },
    { label: 'Rating (Low to High)', value: 'rating-asc' },
    { label: 'Experience (High to Low)', value: 'experience-desc' },
    { label: 'Experience (Low to High)', value: 'experience-asc' },
    { label: 'Price (Low to High)', value: 'price-asc' },
    { label: 'Price (High to Low)', value: 'price-desc' },
    { label: 'Distance (Near to Far)', value: 'distance-asc' }
  ]

  const handleFilterChange = (key, value) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleMultiSelect = (key, value) => {
    setLocalFilters(prev => {
      const currentValues = prev[key] || []
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value]
      return {
        ...prev,
        [key]: newValues
      }
    })
  }

  const handleApply = () => {
    onFiltersChange(localFilters)
    onApplyFilters(localFilters)
    onClose()
  }

  const handleReset = () => {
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
    setLocalFilters(resetFilters)
    onFiltersChange(resetFilters)
    onResetFilters()
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (localFilters.search) count++
    if (localFilters.specializations?.length > 0) count++
    if (localFilters.cities?.length > 0) count++
    if (localFilters.experience !== 'any') count++
    if (localFilters.rating !== 'any') count++
    if (localFilters.priceRange !== 'any') count++
    if (localFilters.availability !== 'any') count++
    if (localFilters.languages?.length > 0) count++
    if (localFilters.certifications?.length > 0) count++
    return count
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <FaFilter className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Advanced Search Filters</h3>
              {getActiveFiltersCount() > 0 && (
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                  {getActiveFiltersCount()} active
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Lawyers
                </label>
                <input
                  type="text"
                  placeholder="Name, specialization, or keywords..."
                  value={localFilters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Specializations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaGraduationCap className="inline h-4 w-4 mr-1" />
                  Specializations
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {specializations.map((spec) => (
                    <label key={spec} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.specializations?.includes(spec) || false}
                        onChange={() => handleMultiSelect('specializations', spec)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{spec}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Cities */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaMapMarkerAlt className="inline h-4 w-4 mr-1" />
                  Cities
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {cities.map((city) => (
                    <label key={city} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.cities?.includes(city) || false}
                        onChange={() => handleMultiSelect('cities', city)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{city}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Experience Level
                </label>
                <select
                  value={localFilters.experience || 'any'}
                  onChange={(e) => handleFilterChange('experience', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {experienceRanges.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaStar className="inline h-4 w-4 mr-1" />
                  Minimum Rating
                </label>
                <select
                  value={localFilters.rating || 'any'}
                  onChange={(e) => handleFilterChange('rating', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {ratingRanges.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaDollarSign className="inline h-4 w-4 mr-1" />
                  Hourly Rate
                </label>
                <select
                  value={localFilters.priceRange || 'any'}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {priceRanges.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Availability */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaClock className="inline h-4 w-4 mr-1" />
                  Availability
                </label>
                <select
                  value={localFilters.availability || 'any'}
                  onChange={(e) => handleFilterChange('availability', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {availabilityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaSort className="inline h-4 w-4 mr-1" />
                  Sort By
                </label>
                <select
                  value={localFilters.sortBy || 'relevance'}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Languages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Languages
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['English', 'Spanish', 'French', 'German', 'Chinese', 'Arabic', 'Hindi', 'Portuguese'].map((lang) => (
                    <label key={lang} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.languages?.includes(lang) || false}
                        onChange={() => handleMultiSelect('languages', lang)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{lang}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Certifications
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Board Certified', 'AV Rated', 'Super Lawyers', 'Best Lawyers', 'Martindale-Hubbell'].map((cert) => (
                    <label key={cert} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.certifications?.includes(cert) || false}
                        onChange={() => handleMultiSelect('certifications', cert)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{cert}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Reset All
            </button>
            <button
              onClick={handleApply}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
            >
              <FaCheck className="h-4 w-4" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdvancedLawyerFilters
