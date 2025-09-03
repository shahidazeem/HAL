import React, { useState, useEffect } from 'react'
import { 
  FiSearch, 
  FiFilter, 
  FiX, 
  FiMapPin, 
  FiBriefcase, 
  FiStar, 
  FiDollarSign, 
  FiClock, 
  FiShield,
  FiTrendingUp,
  FiUsers,
  FiAward,
  FiChevronDown,
  FiChevronUp,
  FiSliders,
  FiCheck,
  FiZap
} from 'react-icons/fi'
import './SearchFilters.css'

const SearchFilters = ({ 
  filters, 
  onFilterChange, 
  options = {},
  onSearch,
  isLoading = false 
}) => {
  const [localFilters, setLocalFilters] = useState(filters)
  const [expandedSections, setExpandedSections] = useState({
    location: true,
    specialization: true,
    experience: true,
    pricing: true,
    availability: true
  })

  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])



  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFilterChange(key, value)
  }

  const handleMultiSelect = (key, value) => {
    const currentValues = localFilters[key] || []
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value]
    
    handleFilterChange(key, newValues)
  }

  const clearAllFilters = () => {
    const clearedFilters = {
      search: '',
      cities: [],
      serviceTypes: [],
      courtTypes: [],
      minRating: '',
      maxFee: '',
      experience: '',
      availability: '',
      verified: false,
      successRate: '',
      languages: [],
      priceRange: '',
      minExperience: ''
    }
    setLocalFilters(clearedFilters)
    Object.keys(clearedFilters).forEach(key => {
      onFilterChange(key, clearedFilters[key])
    })
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const getActiveFiltersCount = () => {
    let count = 0
    Object.entries(localFilters).forEach(([key, value]) => {
      // Skip pagination and sorting fields
      if (key === 'page' || key === 'limit' || key === 'sort') return
      
      // Count only meaningful filter values
      if (value && value !== '' && value !== false && value !== 0) {
        if (Array.isArray(value) && value.length > 0) {
          count += 1 // Count as 1 filter category, not individual items
        } else if (typeof value === 'string' && value.trim() !== '') {
          count += 1
        } else if (typeof value === 'number' && value > 0) {
          count += 1
        } else if (typeof value === 'boolean' && value === true) {
          count += 1
        }
      }
    })
    return count
  }

  const activeFiltersCount = getActiveFiltersCount()

  const FilterSection = ({ title, icon: Icon, section, children, defaultExpanded = true }) => (
    <div className="filter-section border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => toggleSection(section)}
        className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between text-left transition-colors"
      >
        <div className="flex items-center space-x-2">
          <Icon className="h-4 w-4 text-gray-600" />
          <span className="font-medium text-gray-900">{title}</span>
        </div>
        {expandedSections[section] ? (
          <FiChevronUp className="h-4 w-4 text-gray-500" />
        ) : (
          <FiChevronDown className="h-4 w-4 text-gray-500" />
        )}
      </button>
      
      {expandedSections[section] && (
        <div className="filter-section-content p-4 bg-white">
          {children}
        </div>
      )}
    </div>
  )

  const CheckboxFilter = ({ label, value, checked, onChange, icon: Icon }) => (
    <label className="filter-checkbox flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
      />
      <div className="flex items-center space-x-2">
        {Icon && <Icon className="h-4 w-4 text-gray-500" />}
        <span className="text-sm text-gray-700">{label}</span>
      </div>
    </label>
  )

  const RangeFilter = ({ label, min, max, step = 1, value, onChange, formatValue }) => (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-500">{formatValue ? formatValue(value) : value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value || min}
        onChange={(e) => onChange(e.target.value)}
        className="range-slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{formatValue ? formatValue(min) : min}</span>
        <span>{formatValue ? formatValue(max) : max}</span>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FiSearch className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search lawyers by name, specialization, or keywords..."
          value={localFilters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="filter-input block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FiSliders className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          {activeFiltersCount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {activeFiltersCount} active
            </span>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
          >
            <FiX className="h-4 w-4" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Filter Sections */}
      <div className="space-y-3">
        {/* Location Filter */}
        <FilterSection title="Location" icon={FiMapPin} section="location">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Cities</label>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {options.cities && options.cities.length > 0 ? (
                options.cities.map((city) => (
                  <CheckboxFilter
                    key={city._id}
                    label={city.name}
                    value={city._id}
                    checked={localFilters.cities?.includes(city._id) || false}
                    onChange={() => handleMultiSelect('cities', city._id)}
                    icon={FiMapPin}
                  />
                ))
              ) : (
                <div className="text-sm text-gray-500 py-2">
                  {options.cities ? 'No cities available' : 'Loading cities...'}
                </div>
              )}
            </div>
          </div>
        </FilterSection>

        {/* Specialization Filter */}
        <FilterSection title="Specialization" icon={FiBriefcase} section="specialization">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Types</label>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {options.serviceTypes && options.serviceTypes.length > 0 ? (
                options.serviceTypes.map((service) => (
                  <CheckboxFilter
                    key={service}
                    label={service}
                    value={service}
                    checked={localFilters.serviceTypes?.includes(service) || false}
                    onChange={() => handleMultiSelect('serviceTypes', service)}
                    icon={FiBriefcase}
                  />
                ))
              ) : (
                <div className="text-sm text-gray-500 py-2">
                  {options.serviceTypes ? 'No service types available' : 'Loading service types...'}
                </div>
              )}
            </div>
          </div>
        </FilterSection>

        {/* Experience Filter */}
        <FilterSection title="Experience & Rating" icon={FiAward} section="experience">
          <div className="space-y-4">
            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Rating</label>
                              <select
                  value={localFilters.minRating || ''}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  className="filter-select w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                <option value="">Any Rating</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
                <option value="3.0">3.0+ Stars</option>
              </select>
            </div>

            {/* Experience Years */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
                              <select
                  value={localFilters.experience || ''}
                  onChange={(e) => handleFilterChange('experience', e.target.value)}
                  className="filter-select w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                <option value="">Any Experience</option>
                <option value="15">15+ Years</option>
                <option value="10">10+ Years</option>
                <option value="5">5+ Years</option>
                <option value="3">3+ Years</option>
                <option value="1">1+ Years</option>
              </select>
            </div>

            {/* Success Rate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Success Rate</label>
                              <select
                  value={localFilters.successRate || ''}
                  onChange={(e) => handleFilterChange('successRate', e.target.value)}
                  className="filter-select w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                <option value="">Any Success Rate</option>
                <option value="90">90%+ Success Rate</option>
                <option value="80">80%+ Success Rate</option>
                <option value="70">70%+ Success Rate</option>
                <option value="60">60%+ Success Rate</option>
              </select>
            </div>
          </div>
        </FilterSection>

        {/* Pricing Filter */}
        <FilterSection title="Pricing" icon={FiDollarSign} section="pricing">
          <div className="space-y-4">
            {/* Max Fee Range */}
            <RangeFilter
              label="Maximum Consultation Fee"
              min="0"
              max="50000"
              step="1000"
              value={localFilters.maxFee || 0}
              onChange={(value) => handleFilterChange('maxFee', value)}
              formatValue={(value) => `Rs. ${parseInt(value).toLocaleString()}`}
            />

            {/* Price Range Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                              <select
                  value={localFilters.priceRange || ''}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="filter-select w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                <option value="">Any Price</option>
                <option value="0-1000">Under Rs. 1,000</option>
                <option value="1000-5000">Rs. 1,000 - 5,000</option>
                <option value="5000-10000">Rs. 5,000 - 10,000</option>
                <option value="10000-20000">Rs. 10,000 - 20,000</option>
                <option value="20000-50000">Rs. 20,000 - 50,000</option>
                <option value="50000+">Rs. 50,000+</option>
              </select>
            </div>
          </div>
        </FilterSection>

        {/* Availability Filter */}
        <FilterSection title="Availability" icon={FiClock} section="availability">
          <div className="space-y-3">
            <CheckboxFilter
              label="Available Now"
              value="available"
              checked={localFilters.availability === 'available'}
              onChange={() => handleFilterChange('availability', 'available')}
              icon={FiZap}
            />
            <CheckboxFilter
              label="Weekdays Only"
              value="weekdays"
              checked={localFilters.availability === 'weekdays'}
              onChange={() => handleFilterChange('availability', 'weekdays')}
              icon={FiClock}
            />
            <CheckboxFilter
              label="Weekends Only"
              value="weekends"
              checked={localFilters.availability === 'weekends'}
              onChange={() => handleFilterChange('availability', 'weekends')}
              icon={FiClock}
            />
            <CheckboxFilter
              label="Evening Appointments"
              value="evening"
              checked={localFilters.availability === 'evening'}
              onChange={() => handleFilterChange('availability', 'evening')}
              icon={FiClock}
            />
          </div>
        </FilterSection>

        {/* Verification Filter */}
        <FilterSection title="Verification" icon={FiShield} section="verification">
          <div className="space-y-3">
            <CheckboxFilter
              label="Verified Lawyers Only"
              value="verified"
              checked={localFilters.verified === true}
              onChange={() => handleFilterChange('verified', true)}
              icon={FiShield}
            />
            <CheckboxFilter
              label="Show All Lawyers"
              value="all"
              checked={localFilters.verified === false}
              onChange={() => handleFilterChange('verified', false)}
              icon={FiUsers}
            />
          </div>
        </FilterSection>
      </div>

      {/* Search Button */}
      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={() => onSearch && onSearch(localFilters)}
          disabled={isLoading}
          className="search-button w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          {isLoading ? (
            <>
              <div className="loading-spinner rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Searching...</span>
            </>
          ) : (
            <>
              <FiSearch className="h-4 w-4" />
              <span>Search Lawyers</span>
            </>
          )}
        </button>
      </div>

      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Active Filters:</h4>
          <div className="flex flex-wrap gap-2">
            {localFilters.search && (
              <span className="active-filter-tag inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Search: "{localFilters.search}"
                <button
                  onClick={() => handleFilterChange('search', '')}
                  className="ml-1 p-0.5 hover:bg-blue-200 rounded-full"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {localFilters.cities?.map((cityId) => {
              const city = options.cities?.find(c => c._id === cityId)
              return city ? (
                <span key={cityId} className="active-filter-tag inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <FiMapPin className="w-3 h-3 mr-1" />
                  {city.name}
                  <button
                    onClick={() => handleMultiSelect('cities', cityId)}
                    className="ml-1 p-0.5 hover:bg-green-200 rounded-full"
                  >
                    <FiX className="w-3 h-3" />
                  </button>
                </span>
              ) : null
            })}
            
            {localFilters.serviceTypes?.map((service) => (
              <span key={service} className="active-filter-tag inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                <FiBriefcase className="w-3 h-3 mr-1" />
                {service}
                <button
                  onClick={() => handleMultiSelect('serviceTypes', service)}
                  className="ml-1 p-0.5 hover:bg-purple-200 rounded-full"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            ))}
            
            {localFilters.minRating && (
              <span className="active-filter-tag inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                <FiStar className="w-3 h-3 mr-1" />
                {localFilters.minRating}+ stars
                <button
                  onClick={() => handleFilterChange('minRating', '')}
                  className="ml-1 p-0.5 hover:bg-yellow-200 rounded-full"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {localFilters.maxFee && localFilters.maxFee > 0 && (
              <span className="active-filter-tag inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                <FiDollarSign className="w-3 h-3 mr-1" />
                Under Rs. {parseInt(localFilters.maxFee).toLocaleString()}
                <button
                  onClick={() => handleFilterChange('maxFee', '')}
                  className="ml-1 p-0.5 hover:bg-orange-200 rounded-full"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}


    </div>
  )
}

export default SearchFilters
