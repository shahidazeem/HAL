import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  // Loading states
  isLoading: false,
  loadingStates: {
    auth: false,
    lawyers: false,
    cases: false,
    chat: false,
    notifications: false,
    dashboard: false,
    profile: false,
    upload: false,
  },
  
  // Modal states
  modals: {
    login: false,
    register: false,
    chat: false,
    bookConsultation: false,
    contactLawyer: false,
    caseDetails: false,
    profileEdit: false,
    documentUpload: false,
    payment: false,
    videoCall: false,
    filePreview: false,
    deleteConfirmation: false,
    success: false,
    error: false,
  },
  
  // Notification states
  notifications: {
    show: false,
    type: 'info', // 'success', 'error', 'warning', 'info'
    message: '',
    duration: 5000,
  },
  
  // Theme and UI preferences
  theme: {
    mode: 'light', // 'light', 'dark'
    primaryColor: 'blue',
    sidebarCollapsed: false,
  },
  
  // Sidebar state
  sidebar: {
    isOpen: false,
    activeItem: 'dashboard',
  },
  
  // Form states
  forms: {
    isSubmitting: false,
    errors: {},
    touched: {},
  },
  
  // Search and filter states
  search: {
    query: '',
    filters: {},
    sortBy: 'relevance',
    sortOrder: 'desc',
  },
  
  // Pagination states
  pagination: {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0,
  },
  
  // File upload states
  upload: {
    isUploading: false,
    progress: 0,
    files: [],
    errors: [],
  },
  
  // Chat UI states
  chat: {
    isMinimized: false,
    isFullscreen: false,
    activeChat: null,
    unreadCount: 0,
    typingUsers: [],
  },
  
  // Responsive states
  responsive: {
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    sidebarBreakpoint: 768,
  },
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Loading actions
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setLoadingState: (state, action) => {
      const { key, value } = action.payload
      state.loadingStates[key] = value
    },
    clearLoadingStates: (state) => {
      state.loadingStates = initialState.loadingStates
    },
    
    // Modal actions
    openModal: (state, action) => {
      const modalName = action.payload
      state.modals[modalName] = true
    },
    closeModal: (state, action) => {
      const modalName = action.payload
      state.modals[modalName] = false
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key] = false
      })
    },
    
    // Notification actions
    showNotification: (state, action) => {
      const { type = 'info', message, duration = 5000 } = action.payload
      state.notifications = {
        show: true,
        type,
        message,
        duration,
      }
    },
    hideNotification: (state) => {
      state.notifications.show = false
    },
    clearNotification: (state) => {
      state.notifications = initialState.notifications
    },
    
    // Theme actions
    setTheme: (state, action) => {
      state.theme.mode = action.payload
    },
    setPrimaryColor: (state, action) => {
      state.theme.primaryColor = action.payload
    },
    toggleSidebarCollapsed: (state) => {
      state.theme.sidebarCollapsed = !state.theme.sidebarCollapsed
    },
    
    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebar.isOpen = !state.sidebar.isOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebar.isOpen = action.payload
    },
    setActiveSidebarItem: (state, action) => {
      state.sidebar.activeItem = action.payload
    },
    
    // Form actions
    setFormSubmitting: (state, action) => {
      state.forms.isSubmitting = action.payload
    },
    setFormErrors: (state, action) => {
      const { formName, errors } = action.payload
      state.forms.errors[formName] = errors
    },
    clearFormErrors: (state, action) => {
      const formName = action.payload
      delete state.forms.errors[formName]
    },
    setFormTouched: (state, action) => {
      const { formName, touched } = action.payload
      state.forms.touched[formName] = touched
    },
    
    // Search and filter actions
    setSearchQuery: (state, action) => {
      state.search.query = action.payload
    },
    setSearchFilters: (state, action) => {
      state.search.filters = { ...state.search.filters, ...action.payload }
    },
    clearSearchFilters: (state) => {
      state.search.filters = {}
    },
    setSortBy: (state, action) => {
      state.search.sortBy = action.payload
    },
    setSortOrder: (state, action) => {
      state.search.sortOrder = action.payload
    },
    
    // Pagination actions
    setCurrentPage: (state, action) => {
      state.pagination.currentPage = action.payload
    },
    setItemsPerPage: (state, action) => {
      state.pagination.itemsPerPage = action.payload
    },
    setTotalItems: (state, action) => {
      state.pagination.totalItems = action.payload
    },
    setTotalPages: (state, action) => {
      state.pagination.totalPages = action.payload
    },
    resetPagination: (state) => {
      state.pagination.currentPage = 1
    },
    
    // Upload actions
    setUploading: (state, action) => {
      state.upload.isUploading = action.payload
    },
    setUploadProgress: (state, action) => {
      state.upload.progress = action.payload
    },
    addUploadFile: (state, action) => {
      state.upload.files.push(action.payload)
    },
    removeUploadFile: (state, action) => {
      const index = action.payload
      state.upload.files.splice(index, 1)
    },
    setUploadErrors: (state, action) => {
      state.upload.errors = action.payload
    },
    clearUploadState: (state) => {
      state.upload = initialState.upload
    },
    
    // Chat UI actions
    setChatMinimized: (state, action) => {
      state.chat.isMinimized = action.payload
    },
    setChatFullscreen: (state, action) => {
      state.chat.isFullscreen = action.payload
    },
    setActiveChat: (state, action) => {
      state.chat.activeChat = action.payload
    },
    setUnreadCount: (state, action) => {
      state.chat.unreadCount = action.payload
    },
    addTypingUser: (state, action) => {
      if (!state.chat.typingUsers.includes(action.payload)) {
        state.chat.typingUsers.push(action.payload)
      }
    },
    removeTypingUser: (state, action) => {
      state.chat.typingUsers = state.chat.typingUsers.filter(
        user => user !== action.payload
      )
    },
    clearTypingUsers: (state) => {
      state.chat.typingUsers = []
    },
    
    // Responsive actions
    setResponsiveState: (state, action) => {
      const { isMobile, isTablet, isDesktop } = action.payload
      state.responsive.isMobile = isMobile
      state.responsive.isTablet = isTablet
      state.responsive.isDesktop = isDesktop
    },
    
    // Reset actions
    resetUI: (state) => {
      return { ...initialState }
    },
    resetModals: (state) => {
      state.modals = initialState.modals
    },
    resetNotifications: (state) => {
      state.notifications = initialState.notifications
    },
    resetForms: (state) => {
      state.forms = initialState.forms
    },
    resetSearch: (state) => {
      state.search = initialState.search
    },
    resetPagination: (state) => {
      state.pagination = initialState.pagination
    },
  },
})

// Export actions
export const {
  setLoading,
  setLoadingState,
  clearLoadingStates,
  openModal,
  closeModal,
  closeAllModals,
  showNotification,
  hideNotification,
  clearNotification,
  setTheme,
  setPrimaryColor,
  toggleSidebarCollapsed,
  toggleSidebar,
  setSidebarOpen,
  setActiveSidebarItem,
  setFormSubmitting,
  setFormErrors,
  clearFormErrors,
  setFormTouched,
  setSearchQuery,
  setSearchFilters,
  clearSearchFilters,
  setSortBy,
  setSortOrder,
  setCurrentPage,
  setItemsPerPage,
  setTotalItems,
  setTotalPages,
  setUploading,
  setUploadProgress,
  addUploadFile,
  removeUploadFile,
  setUploadErrors,
  clearUploadState,
  setChatMinimized,
  setChatFullscreen,
  setActiveChat,
  setUnreadCount,
  addTypingUser,
  removeTypingUser,
  clearTypingUsers,
  setResponsiveState,
  resetUI,
  resetModals,
  resetNotifications,
  resetForms,
  resetSearch,
} = uiSlice.actions

// Export selectors
export const selectUI = (state) => state.ui
export const selectLoading = (state) => state.ui.isLoading
export const selectLoadingStates = (state) => state.ui.loadingStates
export const selectIsLoading = (state, key) => state.ui.loadingStates[key] || false
export const selectModals = (state) => state.ui.modals
export const selectModalOpen = (state, modalName) => state.ui.modals[modalName]
export const selectNotifications = (state) => state.ui.notifications
export const selectTheme = (state) => state.ui.theme
export const selectSidebar = (state) => state.ui.sidebar
export const selectForms = (state) => state.ui.forms
export const selectSearch = (state) => state.ui.search
export const selectPagination = (state) => state.ui.pagination
export const selectUpload = (state) => state.ui.upload
export const selectChat = (state) => state.ui.chat
export const selectResponsive = (state) => state.ui.responsive

// Export reducer as default
export default uiSlice.reducer
