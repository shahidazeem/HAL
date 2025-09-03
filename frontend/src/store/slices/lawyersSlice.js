import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import lawyersService from '../../services/lawyersService'

// Async thunks
export const searchLawyers = createAsyncThunk(
  'lawyers/search',
  async (searchParams, { rejectWithValue }) => {
    try {
      const response = await lawyersService.searchLawyers(searchParams)
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed')
    }
  }
)

export const getLawyerById = createAsyncThunk(
  'lawyers/getById',
  async (lawyerId, { rejectWithValue }) => {
    try {
      const response = await lawyersService.getLawyerById(lawyerId)
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get lawyer')
    }
  }
)

export const createLawyerProfile = createAsyncThunk(
  'lawyers/createProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await lawyersService.createProfile(profileData)
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Profile creation failed')
    }
  }
)

export const updateLawyerProfile = createAsyncThunk(
  'lawyers/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await lawyersService.updateProfile(profileData)
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Profile update failed')
    }
  }
)

export const uploadProfileImage = createAsyncThunk(
  'lawyers/uploadImage',
  async (imageFile, { rejectWithValue }) => {
    try {
      const response = await lawyersService.uploadProfileImage(imageFile)
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Image upload failed')
    }
  }
)

export const uploadDocuments = createAsyncThunk(
  'lawyers/uploadDocuments',
  async (documentsData, { rejectWithValue }) => {
    try {
      const response = await lawyersService.uploadDocuments(documentsData)
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Document upload failed')
    }
  }
)

export const getLawyerStats = createAsyncThunk(
  'lawyers/getStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await lawyersService.getDashboardStats()
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get stats')
    }
  }
)

export const getLawyerOptions = createAsyncThunk(
  'lawyers/getOptions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await lawyersService.getOptions()
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get options')
    }
  }
)

export const getFeaturedLawyers = createAsyncThunk(
  'lawyers/getFeatured',
  async (limit = 8, { rejectWithValue }) => {
    try {
      const response = await lawyersService.searchLawyers({ 
        limit, 
        sort: 'rating',
        featured: true 
      })
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get featured lawyers')
    }
  }
)

export const getTopRatedLawyers = createAsyncThunk(
  'lawyers/getTopRated',
  async (limit = 6, { rejectWithValue }) => {
    try {
      const response = await lawyersService.searchLawyers({ 
        limit, 
        sort: 'rating',
        minRating: 4.5 
      })
      return response.data.data // Return the actual data object, not the wrapper
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get top rated lawyers')
    }
  }
)

const initialState = {
  // Search results
  searchResults: [],
  searchLoading: false,
  searchError: null,
  searchFilters: {
    search: '',
    cities: [],
    serviceTypes: [],
    courtTypes: [],
    minExperience: '',
    maxFee: '',
    minRating: '',
    availability: false,
    sort: 'rating',
    page: 1,
    limit: 12,
  },
  searchPagination: {
    page: 1,
    pages: 1,
    total: 0,
    limit: 12,
  },
  
  // Current lawyer profile
  currentLawyer: null,
  currentLawyerLoading: false,
  currentLawyerError: null,
  
  // Featured lawyers
  featuredLawyers: [],
  featuredLoading: false,
  
  // Top rated lawyers
  topRatedLawyers: [],
  topRatedLoading: false,
  
  // Lawyer profile management
  profile: null,
  profileLoading: false,
  profileError: null,
  
  // Dashboard stats
  stats: null,
  statsLoading: false,
  statsError: null,
  
  // Options (service types, court types, cities)
  options: {
    serviceTypes: [],
    courtTypes: [],
    cities: [],
  },
  optionsLoading: false,
  
  // UI state
  viewMode: 'grid', // 'grid' or 'list'
  selectedLawyer: null,
  showFilters: false,
}

const lawyersSlice = createSlice({
  name: 'lawyers',
  initialState,
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = []
      state.searchError = null
    },
    updateSearchFilters: (state, action) => {
      state.searchFilters = { ...state.searchFilters, ...action.payload }
    },
    resetSearchFilters: (state) => {
      state.searchFilters = {
        search: '',
        cities: [],
        serviceTypes: [],
        courtTypes: [],
        minExperience: '',
        maxFee: '',
        minRating: '',
        availability: false,
        sort: 'rating',
        page: 1,
        limit: 12,
      }
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload
    },
    setSelectedLawyer: (state, action) => {
      state.selectedLawyer = action.payload
    },
    toggleFilters: (state) => {
      state.showFilters = !state.showFilters
    },
    clearCurrentLawyer: (state) => {
      state.currentLawyer = null
      state.currentLawyerError = null
    },
    clearProfileError: (state) => {
      state.profileError = null
    },
    updateProfile: (state, action) => {
      state.profile = { ...state.profile, ...action.payload }
    },
    setSearchPage: (state, action) => {
      state.searchFilters.page = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // Search Lawyers
      .addCase(searchLawyers.pending, (state) => {
        state.searchLoading = true
        state.searchError = null
      })
      .addCase(searchLawyers.fulfilled, (state, action) => {
        state.searchLoading = false
        const { lawyers, pagination, filters } = action.payload
        
        if (filters.page === 1) {
          state.searchResults = lawyers
        } else {
          // Append results for pagination
          state.searchResults = [...state.searchResults, ...lawyers]
        }
        
        state.searchPagination = pagination
        state.searchFilters = { ...state.searchFilters, ...filters }
      })
      .addCase(searchLawyers.rejected, (state, action) => {
        state.searchLoading = false
        state.searchError = action.payload
      })
      
      // Get Lawyer by ID
      .addCase(getLawyerById.pending, (state) => {
        state.currentLawyerLoading = true
        state.currentLawyerError = null
      })
      .addCase(getLawyerById.fulfilled, (state, action) => {
        state.currentLawyerLoading = false
        state.currentLawyer = action.payload.lawyer
      })
      .addCase(getLawyerById.rejected, (state, action) => {
        state.currentLawyerLoading = false
        state.currentLawyerError = action.payload
      })
      
      // Create Lawyer Profile
      .addCase(createLawyerProfile.pending, (state) => {
        state.profileLoading = true
        state.profileError = null
      })
      .addCase(createLawyerProfile.fulfilled, (state, action) => {
        state.profileLoading = false
        state.profile = action.payload.profile
      })
      .addCase(createLawyerProfile.rejected, (state, action) => {
        state.profileLoading = false
        state.profileError = action.payload
      })
      
      // Update Lawyer Profile
      .addCase(updateLawyerProfile.pending, (state) => {
        state.profileLoading = true
        state.profileError = null
      })
      .addCase(updateLawyerProfile.fulfilled, (state, action) => {
        state.profileLoading = false
        state.profile = action.payload.profile
      })
      .addCase(updateLawyerProfile.rejected, (state, action) => {
        state.profileLoading = false
        state.profileError = action.payload
      })
      
      // Upload Profile Image
      .addCase(uploadProfileImage.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.profileImage = action.payload.imageUrl
        }
      })
      
      // Upload Documents
      .addCase(uploadDocuments.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.documents = [...(state.profile.documents || []), ...action.payload.documents]
        }
      })
      
      // Get Lawyer Stats
      .addCase(getLawyerStats.pending, (state) => {
        state.statsLoading = true
        state.statsError = null
      })
      .addCase(getLawyerStats.fulfilled, (state, action) => {
        state.statsLoading = false
        state.stats = action.payload
      })
      .addCase(getLawyerStats.rejected, (state, action) => {
        state.statsLoading = false
        state.statsError = action.payload
      })
      
      // Get Lawyer Options
      .addCase(getLawyerOptions.pending, (state) => {
        state.optionsLoading = true
      })
      .addCase(getLawyerOptions.fulfilled, (state, action) => {
        state.optionsLoading = false
        state.options = action.payload
      })
      .addCase(getLawyerOptions.rejected, (state) => {
        state.optionsLoading = false
      })
      
      // Get Featured Lawyers
      .addCase(getFeaturedLawyers.pending, (state) => {
        state.featuredLoading = true
      })
      .addCase(getFeaturedLawyers.fulfilled, (state, action) => {
        state.featuredLoading = false
        state.featuredLawyers = action.payload.lawyers
      })
      .addCase(getFeaturedLawyers.rejected, (state) => {
        state.featuredLoading = false
      })
      
      // Get Top Rated Lawyers
      .addCase(getTopRatedLawyers.pending, (state) => {
        state.topRatedLoading = true
      })
      .addCase(getTopRatedLawyers.fulfilled, (state, action) => {
        state.topRatedLoading = false
        state.topRatedLawyers = action.payload.lawyers
      })
      .addCase(getTopRatedLawyers.rejected, (state) => {
        state.topRatedLoading = false
      })
  },
})

export const {
  clearSearchResults,
  updateSearchFilters,
  resetSearchFilters,
  setViewMode,
  setSelectedLawyer,
  toggleFilters,
  clearCurrentLawyer,
  clearProfileError,
  updateProfile,
  setSearchPage,
} = lawyersSlice.actions

// Selectors
export const selectSearchResults = (state) => state.lawyers.searchResults
export const selectSearchLoading = (state) => state.lawyers.searchLoading
export const selectSearchError = (state) => state.lawyers.searchError
export const selectSearchFilters = (state) => state.lawyers.searchFilters
export const selectSearchPagination = (state) => state.lawyers.searchPagination
export const selectCurrentLawyer = (state) => state.lawyers.currentLawyer
export const selectCurrentLawyerLoading = (state) => state.lawyers.currentLawyerLoading
export const selectFeaturedLawyers = (state) => state.lawyers.featuredLawyers
export const selectTopRatedLawyers = (state) => state.lawyers.topRatedLawyers
export const selectLawyerProfile = (state) => state.lawyers.profile
export const selectLawyerStats = (state) => state.lawyers.stats
export const selectLawyerOptions = (state) => state.lawyers.options
export const selectViewMode = (state) => state.lawyers.viewMode
export const selectShowFilters = (state) => state.lawyers.showFilters

export default lawyersSlice.reducer

