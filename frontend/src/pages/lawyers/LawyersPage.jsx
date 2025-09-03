import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { 
  FiFilter, 
  FiGrid, 
  FiList, 
  FiSearch, 
  FiMapPin, 
  FiStar,
  FiDollarSign,
  FiClock,
  FiAward,
  FiChevronDown,
  FiX,
  FiSliders
} from 'react-icons/fi'

import { 
  searchLawyers, 
  updateSearchFilters, 
  resetSearchFilters,
  setViewMode,
  toggleFilters,
  getLawyerOptions,
  setSearchPage
} from '../../store/slices/lawyersSlice'
import { 
  selectSearchResults, 
  selectSearchLoading, 
  selectSearchFilters,
  selectSearchPagination,
  selectLawyerOptions,
  selectViewMode,
  selectShowFilters
} from '../../store/slices/lawyersSlice'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import LawyerCard from '../../components/lawyers/LawyerCard'
import LawyerListItem from '../../components/lawyers/LawyerListItem'
import LawyerHorizontalCard from '../../components/lawyers/LawyerHorizontalCard'
import SearchFilters from '../../components/lawyers/SearchFilters'
import SortDropdown from '../../components/ui/SortDropdown'
import Pagination from '../../components/ui/Pagination'

const LawyersPage = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  
  const lawyers = useSelector(selectSearchResults)
  const loading = useSelector(selectSearchLoading)
  const filters = useSelector(selectSearchFilters)
  const pagination = useSelector(selectSearchPagination)
  const options = useSelector(selectLawyerOptions)
  

  const viewMode = useSelector(selectViewMode)
  const showFilters = useSelector(selectShowFilters)

  const [localSearch, setLocalSearch] = useState(filters.search)
  const [activeFiltersCount, setActiveFiltersCount] = useState(0)

  useEffect(() => {
    // Load lawyer options (cities, service types, etc.)
    dispatch(getLawyerOptions())
    
    // Initialize filters from URL params
    const urlFilters = {}
    for (const [key, value] of searchParams.entries()) {
      if (key === 'cities' || key === 'serviceTypes' || key === 'courtTypes') {
        urlFilters[key] = value.split(',').filter(Boolean)
      } else {
        urlFilters[key] = value
      }
    }
    
    if (Object.keys(urlFilters).length > 0) {
      dispatch(updateSearchFilters(urlFilters))
    } else {
      // If no filters in URL, load all lawyers
      dispatch(searchLawyers({}))
    }
  }, [dispatch, searchParams])

  useEffect(() => {
    // Search lawyers when filters change (but not on initial load)
    const hasFilters = Object.keys(filters).some(key => {
      if (key === 'page' || key === 'limit' || key === 'sort') return false
      const value = filters[key]
      return value && value !== '' && value !== false && 
             (Array.isArray(value) ? value.length > 0 : true)
    })
    
    if (hasFilters) {
      dispatch(searchLawyers(filters))
    }
  }, [dispatch, filters])

  useEffect(() => {
    // Update URL when filters change
    const params = new URLSearchParams()
    Object.keys(filters).forEach(key => {
      const value = filters[key]
      if (value && value !== '' && value !== false) {
        if (Array.isArray(value) && value.length > 0) {
          params.set(key, value.join(','))
        } else if (!Array.isArray(value)) {
          params.set(key, value.toString())
        }
      }
    })
    setSearchParams(params)
  }, [filters, setSearchParams])

  useEffect(() => {
    // Count active filters
    let count = 0
    Object.keys(filters).forEach(key => {
      if (key === 'page' || key === 'limit' || key === 'sort') return
      const value = filters[key]
      if (value && value !== '' && value !== false) {
        if (Array.isArray(value) && value.length > 0) {
          count += 1 // Count as 1 filter category, not individual items
        } else {
          count += 1
        }
      }
    })
    setActiveFiltersCount(count)
  }, [filters])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    dispatch(updateSearchFilters({ search: localSearch, page: 1 }))
  }

  const handleFilterChange = (filterName, value) => {
    dispatch(updateSearchFilters({ [filterName]: value, page: 1 }))
  }

  const handleClearFilters = () => {
    dispatch(resetSearchFilters())
    setLocalSearch('')
  }

  const handleSortChange = (sortValue) => {
    dispatch(updateSearchFilters({ sort: sortValue, page: 1 }))
  }

  const handlePageChange = (page) => {
    dispatch(setSearchPage(page))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLoadMore = () => {
    dispatch(setSearchPage(pagination.page + 1))
  }

  const sortOptions = [
    { value: 'rating', label: 'Highest Rated' },
    { value: '-rating', label: 'Lowest Rated' },
    { value: 'experience', label: 'Most Experienced' },
    { value: '-experience', label: 'Least Experienced' },
    { value: 'fee', label: 'Lowest Fee' },
    { value: '-fee', label: 'Highest Fee' },
    { value: 'name', label: 'Name A-Z' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Find Legal Experts
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Connect with experienced lawyers across different practice areas
              </p>
            </div>
            
            {/* Search Bar */}
            <div className="mt-4 lg:mt-0 lg:ml-6">
              <form onSubmit={handleSearchSubmit} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search by name, specialization, or location..."
                  className="block w-full lg:w-96 pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                />
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="lg:grid lg:grid-cols-5 lg:gap-8">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block lg:col-span-2`}>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-24">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={handleClearFilters}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Clear all ({activeFiltersCount})
                    </button>
                  )}
                </div>
                
                <SearchFilters
                  filters={filters}
                  options={options}
                  onFilterChange={handleFilterChange}
                  onSearch={(searchFilters) => {
                    dispatch(updateSearchFilters({ ...searchFilters, page: 1 }))
                  }}
                  isLoading={loading}
                />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => dispatch(toggleFilters())}
                  className="lg:hidden flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <FiSliders className="w-4 h-4" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-primary-100 text-primary-800 text-xs rounded-full">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
                
                <div className="text-sm text-gray-500">
                  {loading ? (
                    'Searching...'
                  ) : (
                    `${pagination.total || 0} lawyers found`
                  )}
                </div>
              </div>

                             <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                 {/* Sort Dropdown */}
                 <SortDropdown
                   options={sortOptions}
                   value={filters.sort}
                   onChange={handleSortChange}
                 />
               </div>
            </div>

            {/* Active Filters Tags */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {filters.search && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                    Search: "{filters.search}"
                    <button
                      onClick={() => handleFilterChange('search', '')}
                      className="ml-1 p-0.5 hover:bg-primary-200 rounded-full"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                )}
                
                {filters.cities?.map((city) => (
                  <span key={city} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    <FiMapPin className="w-3 h-3 mr-1" />
                    {options.cities.find(c => c._id === city)?.name || city}
                    <button
                      onClick={() => handleFilterChange('cities', filters.cities.filter(c => c !== city))}
                      className="ml-1 p-0.5 hover:bg-blue-200 rounded-full"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                
                {filters.serviceTypes?.map((service) => (
                  <span key={service} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <FiAward className="w-3 h-3 mr-1" />
                    {service}
                    <button
                      onClick={() => handleFilterChange('serviceTypes', filters.serviceTypes.filter(s => s !== service))}
                      className="ml-1 p-0.5 hover:bg-green-200 rounded-full"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                
                {filters.minRating && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    <FiStar className="w-3 h-3 mr-1" />
                    {filters.minRating}+ stars
                    <button
                      onClick={() => handleFilterChange('minRating', '')}
                      className="ml-1 p-0.5 hover:bg-yellow-200 rounded-full"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                )}
                
                {filters.maxFee && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    <FiDollarSign className="w-3 h-3 mr-1" />
                    Under ${filters.maxFee}
                    <button
                      onClick={() => handleFilterChange('maxFee', '')}
                      className="ml-1 p-0.5 hover:bg-purple-200 rounded-full"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}

                         {/* Results */}
             {loading ? (
               <div className="flex justify-center items-center py-12">
                 <LoadingSpinner size="lg" text="Searching for lawyers..." />
               </div>
             ) : lawyers.length === 0 ? (
               <div className="text-center py-12">
                 <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                   <FiSearch className="w-12 h-12 text-gray-400" />
                 </div>
                 <h3 className="text-lg font-medium text-gray-900 mb-2">No lawyers found</h3>
                 <p className="text-gray-500 mb-4">
                   Try adjusting your search criteria or filters
                 </p>
                 <button
                   onClick={handleClearFilters}
                   className="btn-primary"
                 >
                   Clear Filters
                 </button>
               </div>
             ) : (
               <>
                 {/* Lawyers Horizontal Cards */}
                 <div className="space-y-4">
                   {lawyers.map((lawyer) => (
                     <LawyerHorizontalCard key={lawyer._id} lawyer={lawyer} />
                   ))}
                 </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="mt-8">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.pages}
                      onPageChange={handlePageChange}
                      showInfo={true}
                      totalItems={pagination.total}
                      itemsPerPage={pagination.limit}
                    />
                  </div>
                )}

                {/* Load More Button (Alternative to pagination) */}
                {pagination.page < pagination.pages && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={handleLoadMore}
                      className="btn-secondary"
                    >
                      Load More Lawyers
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LawyersPage



