import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import casesService from '../../services/casesService'

// Async thunks
export const getCases = createAsyncThunk(
  'cases/getCases',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await casesService.getCases(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get cases')
    }
  }
)

export const getCaseById = createAsyncThunk(
  'cases/getCaseById',
  async (caseId, { rejectWithValue }) => {
    try {
      const response = await casesService.getCaseById(caseId)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get case')
    }
  }
)

export const createCase = createAsyncThunk(
  'cases/createCase',
  async (caseData, { rejectWithValue }) => {
    try {
      const response = await casesService.createCase(caseData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create case')
    }
  }
)

export const requestLawyer = createAsyncThunk(
  'cases/requestLawyer',
  async ({ caseId, lawyerId, message }, { rejectWithValue }) => {
    try {
      const response = await casesService.requestLawyer(caseId, lawyerId, message)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to request lawyer')
    }
  }
)

export const acceptCase = createAsyncThunk(
  'cases/acceptCase',
  async ({ caseId, ...acceptData }, { rejectWithValue }) => {
    try {
      const response = await casesService.acceptCase(caseId, acceptData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to accept case')
    }
  }
)

export const rejectCase = createAsyncThunk(
  'cases/rejectCase',
  async ({ caseId, reason }, { rejectWithValue }) => {
    try {
      const response = await casesService.rejectCase(caseId, reason)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject case')
    }
  }
)

export const closeCase = createAsyncThunk(
  'cases/closeCase',
  async ({ caseId, result, resultDescription }, { rejectWithValue }) => {
    try {
      const response = await casesService.closeCase(caseId, result, resultDescription)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to close case')
    }
  }
)

export const addHearing = createAsyncThunk(
  'cases/addHearing',
  async ({ caseId, hearingData }, { rejectWithValue }) => {
    try {
      const response = await casesService.addHearing(caseId, hearingData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add hearing')
    }
  }
)

export const uploadCaseDocuments = createAsyncThunk(
  'cases/uploadDocuments',
  async ({ caseId, files, type, description }, { rejectWithValue }) => {
    try {
      const response = await casesService.uploadDocuments(caseId, files, type, description)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload documents')
    }
  }
)

export const getCaseTimeline = createAsyncThunk(
  'cases/getTimeline',
  async (caseId, { rejectWithValue }) => {
    try {
      const response = await casesService.getCaseTimeline(caseId)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get case timeline')
    }
  }
)

const initialState = {
  // Cases list
  cases: [],
  casesLoading: false,
  casesError: null,
  casesPagination: {
    page: 1,
    pages: 1,
    total: 0,
    limit: 10,
  },
  
  // Current case
  currentCase: null,
  currentCaseLoading: false,
  currentCaseError: null,
  
  // Case timeline
  timeline: [],
  timelineLoading: false,
  timelineError: null,
  
  // Case filters
  filters: {
    status: '',
    search: '',
    page: 1,
    limit: 10,
    sort: '-createdAt',
  },
  
  // Case creation
  createLoading: false,
  createError: null,
  
  // Case actions
  actionLoading: false,
  actionError: null,
  
  // Document upload
  uploadLoading: false,
  uploadProgress: 0,
  uploadError: null,
  
  // UI state
  selectedCase: null,
  showCreateModal: false,
  showTimelineModal: false,
}

const casesSlice = createSlice({
  name: 'cases',
  initialState,
  reducers: {
    clearError: (state) => {
      state.casesError = null
      state.currentCaseError = null
      state.timelineError = null
      state.createError = null
      state.actionError = null
      state.uploadError = null
    },
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    resetFilters: (state) => {
      state.filters = {
        status: '',
        search: '',
        page: 1,
        limit: 10,
        sort: '-createdAt',
      }
    },
    setSelectedCase: (state, action) => {
      state.selectedCase = action.payload
    },
    clearCurrentCase: (state) => {
      state.currentCase = null
      state.currentCaseError = null
      state.timeline = []
    },
    setShowCreateModal: (state, action) => {
      state.showCreateModal = action.payload
    },
    setShowTimelineModal: (state, action) => {
      state.showTimelineModal = action.payload
    },
    updateCaseStatus: (state, action) => {
      const { caseId, status } = action.payload
      
      // Update in cases list
      const caseIndex = state.cases.findIndex(c => c._id === caseId)
      if (caseIndex !== -1) {
        state.cases[caseIndex].status = status
      }
      
      // Update current case
      if (state.currentCase && state.currentCase._id === caseId) {
        state.currentCase.status = status
      }
    },
    addCaseDocument: (state, action) => {
      const { caseId, document } = action.payload
      
      // Update current case
      if (state.currentCase && state.currentCase._id === caseId) {
        state.currentCase.caseFiles = state.currentCase.caseFiles || []
        state.currentCase.caseFiles.push(document)
      }
    },
    removeCaseDocument: (state, action) => {
      const { caseId, documentId } = action.payload
      
      // Update current case
      if (state.currentCase && state.currentCase._id === caseId) {
        state.currentCase.caseFiles = state.currentCase.caseFiles?.filter(
          doc => doc._id !== documentId
        ) || []
      }
    },
    addHearingToCase: (state, action) => {
      const { caseId, hearing } = action.payload
      
      // Update current case
      if (state.currentCase && state.currentCase._id === caseId) {
        state.currentCase.hearings = state.currentCase.hearings || []
        state.currentCase.hearings.push(hearing)
      }
    },
    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Cases
      .addCase(getCases.pending, (state) => {
        state.casesLoading = true
        state.casesError = null
      })
      .addCase(getCases.fulfilled, (state, action) => {
        state.casesLoading = false
        const { cases, pagination } = action.payload
        
        if (pagination.page === 1) {
          state.cases = cases
        } else {
          // Append for pagination
          state.cases = [...state.cases, ...cases]
        }
        
        state.casesPagination = pagination
      })
      .addCase(getCases.rejected, (state, action) => {
        state.casesLoading = false
        state.casesError = action.payload
      })
      
      // Get Case by ID
      .addCase(getCaseById.pending, (state) => {
        state.currentCaseLoading = true
        state.currentCaseError = null
      })
      .addCase(getCaseById.fulfilled, (state, action) => {
        state.currentCaseLoading = false
        state.currentCase = action.payload.case
      })
      .addCase(getCaseById.rejected, (state, action) => {
        state.currentCaseLoading = false
        state.currentCaseError = action.payload
      })
      
      // Create Case
      .addCase(createCase.pending, (state) => {
        state.createLoading = true
        state.createError = null
      })
      .addCase(createCase.fulfilled, (state, action) => {
        state.createLoading = false
        state.cases.unshift(action.payload.case)
        state.showCreateModal = false
      })
      .addCase(createCase.rejected, (state, action) => {
        state.createLoading = false
        state.createError = action.payload
      })
      
      // Request Lawyer
      .addCase(requestLawyer.pending, (state) => {
        state.actionLoading = true
        state.actionError = null
      })
      .addCase(requestLawyer.fulfilled, (state, action) => {
        state.actionLoading = false
        // Update case in list
        const caseIndex = state.cases.findIndex(c => c._id === action.meta.arg.caseId)
        if (caseIndex !== -1) {
          state.cases[caseIndex] = { ...state.cases[caseIndex], lawyerId: action.meta.arg.lawyerId }
        }
      })
      .addCase(requestLawyer.rejected, (state, action) => {
        state.actionLoading = false
        state.actionError = action.payload
      })
      
      // Accept Case
      .addCase(acceptCase.pending, (state) => {
        state.actionLoading = true
        state.actionError = null
      })
      .addCase(acceptCase.fulfilled, (state, action) => {
        state.actionLoading = false
        const updatedCase = action.payload.case
        
        // Update in cases list
        const caseIndex = state.cases.findIndex(c => c._id === updatedCase._id)
        if (caseIndex !== -1) {
          state.cases[caseIndex] = updatedCase
        }
        
        // Update current case
        if (state.currentCase && state.currentCase._id === updatedCase._id) {
          state.currentCase = updatedCase
        }
      })
      .addCase(acceptCase.rejected, (state, action) => {
        state.actionLoading = false
        state.actionError = action.payload
      })
      
      // Reject Case
      .addCase(rejectCase.pending, (state) => {
        state.actionLoading = true
        state.actionError = null
      })
      .addCase(rejectCase.fulfilled, (state, action) => {
        state.actionLoading = false
        // Update case status to pending (available for other lawyers)
        const caseIndex = state.cases.findIndex(c => c._id === action.meta.arg.caseId)
        if (caseIndex !== -1) {
          state.cases[caseIndex].status = 'pending'
          state.cases[caseIndex].lawyerId = null
        }
      })
      .addCase(rejectCase.rejected, (state, action) => {
        state.actionLoading = false
        state.actionError = action.payload
      })
      
      // Close Case
      .addCase(closeCase.pending, (state) => {
        state.actionLoading = true
        state.actionError = null
      })
      .addCase(closeCase.fulfilled, (state, action) => {
        state.actionLoading = false
        const updatedCase = action.payload.case
        
        // Update in cases list
        const caseIndex = state.cases.findIndex(c => c._id === updatedCase._id)
        if (caseIndex !== -1) {
          state.cases[caseIndex] = updatedCase
        }
        
        // Update current case
        if (state.currentCase && state.currentCase._id === updatedCase._id) {
          state.currentCase = updatedCase
        }
      })
      .addCase(closeCase.rejected, (state, action) => {
        state.actionLoading = false
        state.actionError = action.payload
      })
      
      // Add Hearing
      .addCase(addHearing.pending, (state) => {
        state.actionLoading = true
        state.actionError = null
      })
      .addCase(addHearing.fulfilled, (state, action) => {
        state.actionLoading = false
        const hearing = action.payload.hearing
        const caseId = action.meta.arg.caseId
        
        // Add to current case
        if (state.currentCase && state.currentCase._id === caseId) {
          state.currentCase.hearings = state.currentCase.hearings || []
          state.currentCase.hearings.push(hearing)
        }
      })
      .addCase(addHearing.rejected, (state, action) => {
        state.actionLoading = false
        state.actionError = action.payload
      })
      
      // Upload Documents
      .addCase(uploadCaseDocuments.pending, (state) => {
        state.uploadLoading = true
        state.uploadError = null
        state.uploadProgress = 0
      })
      .addCase(uploadCaseDocuments.fulfilled, (state, action) => {
        state.uploadLoading = false
        state.uploadProgress = 100
        const documents = action.payload.documents
        const caseId = action.meta.arg.caseId
        
        // Add to current case
        if (state.currentCase && state.currentCase._id === caseId) {
          state.currentCase.caseFiles = [...(state.currentCase.caseFiles || []), ...documents]
        }
      })
      .addCase(uploadCaseDocuments.rejected, (state, action) => {
        state.uploadLoading = false
        state.uploadProgress = 0
        state.uploadError = action.payload
      })
      
      // Get Timeline
      .addCase(getCaseTimeline.pending, (state) => {
        state.timelineLoading = true
        state.timelineError = null
      })
      .addCase(getCaseTimeline.fulfilled, (state, action) => {
        state.timelineLoading = false
        state.timeline = action.payload.timeline
      })
      .addCase(getCaseTimeline.rejected, (state, action) => {
        state.timelineLoading = false
        state.timelineError = action.payload
      })
  },
})

export const {
  clearError,
  updateFilters,
  resetFilters,
  setSelectedCase,
  clearCurrentCase,
  setShowCreateModal,
  setShowTimelineModal,
  updateCaseStatus,
  addCaseDocument,
  removeCaseDocument,
  addHearingToCase,
  setUploadProgress,
} = casesSlice.actions

// Selectors
export const selectCases = (state) => state.cases.cases
export const selectCasesLoading = (state) => state.cases.casesLoading
export const selectCasesError = (state) => state.cases.casesError
export const selectCasesPagination = (state) => state.cases.casesPagination
export const selectCurrentCase = (state) => state.cases.currentCase
export const selectCurrentCaseLoading = (state) => state.cases.currentCaseLoading
export const selectCaseTimeline = (state) => state.cases.timeline
export const selectTimelineLoading = (state) => state.cases.timelineLoading
export const selectCaseFilters = (state) => state.cases.filters
export const selectCreateLoading = (state) => state.cases.createLoading
export const selectActionLoading = (state) => state.cases.actionLoading
export const selectUploadLoading = (state) => state.cases.uploadLoading
export const selectUploadProgress = (state) => state.cases.uploadProgress

export default casesSlice.reducer



