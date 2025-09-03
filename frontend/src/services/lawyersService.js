import api, { uploadWithProgress } from './api'

class LawyersService {
  // Get all lawyers
  async getLawyers() {
    return await api.get('/lawyers')
  }

  // Save lawyer
  async saveLawyer(lawyerId) {
    return await api.post(`/lawyers/${lawyerId}/save`)
  }

  // Search lawyers with filters
  async searchLawyers(filters = {}) {
    const queryParams = new URLSearchParams()
    
    Object.keys(filters).forEach(key => {
      const value = filters[key]
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => queryParams.append(key, v))
        } else {
          queryParams.append(key, value)
        }
      }
    })

    return await api.get(`/lawyers?${queryParams.toString()}`)
  }

  // Get lawyer by ID
  async getLawyerById(lawyerId) {
    console.log('LawyersService - Getting lawyer by ID:', lawyerId)
    const response = await api.get(`/lawyers/${lawyerId}`)
    console.log('LawyersService - Lawyer response:', response.data)
    return response
  }

  // Get lawyer reviews
  async getLawyerReviews(lawyerId) {
    return await api.get(`/lawyers/${lawyerId}/reviews`)
  }

  // Get lawyer cases
  async getLawyerCases(lawyerId) {
    return await api.get(`/lawyers/${lawyerId}/cases`)
  }

  // Get lawyer availability
  async getLawyerAvailability(lawyerId) {
    return await api.get(`/lawyers/${lawyerId}/availability`)
  }

  // Book consultation with lawyer
  async bookConsultation(lawyerId, consultationData) {
    return await api.post(`/lawyers/${lawyerId}/consultations`, consultationData)
  }

  // Get saved lawyers
  async getSavedLawyers() {
    return await api.get('/lawyers/saved')
  }

  // Get favorite lawyers
  async getFavoriteLawyers() {
    return await api.get('/lawyers/favorites')
  }

  // Toggle favorite lawyer
  async toggleFavoriteLawyer(lawyerId) {
    return await api.post(`/lawyers/${lawyerId}/favorite`)
  }

  async getOptions() {
    return await api.get('/lawyers/options')
  }

  async searchLawyersAdvanced(searchData) {
    return await api.post('/lawyers/search', searchData)
  }

  // Profile management
  async createProfile(profileData) {
    // For basic profile creation, send JSON data
    // For profile updates with images, use the separate updateProfile method
    return await api.post('/lawyers/profile', profileData, {
      headers: { 'Content-Type': 'application/json' }
    })
  }

  async updateProfile(profileData) {
    // For profile updates with images, use FormData
    const formData = new FormData()
    
    // Handle profile image
    if (profileData.profileImage instanceof File) {
      formData.append('profileImage', profileData.profileImage)
      delete profileData.profileImage
    }

    // Handle other form data
    Object.keys(profileData).forEach(key => {
      const value = profileData[key]
      if (Array.isArray(value)) {
        value.forEach(item => formData.append(key, item))
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value))
      } else if (value !== null && value !== undefined) {
        formData.append(key, value)
      }
    })

    return await api.put('/lawyers/profile/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async updateProfileWithImage(profileData) {
    // Alias for updateProfile method
    return this.updateProfile(profileData)
  }

  async uploadProfileImage(imageFile, onProgress) {
    return uploadWithProgress('/lawyers/profile-image', 
      { profileImage: imageFile }, 
      onProgress
    )
  }

  async uploadDocuments(documentsData, onProgress) {
    const { files, type, description } = documentsData
    const formData = new FormData()
    
    // Handle multiple files
    if (files instanceof FileList) {
      Array.from(files).forEach((file, index) => {
        formData.append(`documents`, file)
      })
    } else if (Array.isArray(files)) {
      files.forEach((file, index) => {
        formData.append(`documents`, file)
      })
    } else {
      formData.append('documents', files)
    }
    
    if (type) formData.append('type', type)
    if (description) formData.append('description', description)

    return uploadWithProgress('/lawyers/documents', formData, onProgress)
  }

  async deleteDocument(documentId) {
    return await api.delete(`/lawyers/documents/${documentId}`)
  }

  // Dashboard and statistics
  async getDashboardStats() {
    return await api.get('/lawyers/dashboard/stats')
  }

  async getCases(params = {}) {
    const queryParams = new URLSearchParams(params)
    return await api.get(`/lawyers/cases?${queryParams.toString()}`)
  }

  // Reviews and ratings
  async getReviews(lawyerId, params = {}) {
    const queryParams = new URLSearchParams(params)
    return await api.get(`/reviews/lawyer/${lawyerId}?${queryParams.toString()}`)
  }

  // Schedule and availability
  async getSchedule(date) {
    const params = date ? `?date=${date}` : ''
    return await api.get(`/lawyers/schedule${params}`)
  }

  async updateAvailability(availabilityData) {
    return await api.put('/lawyers/availability', availabilityData)
  }

  // Featured and recommended lawyers
  async getFeaturedLawyers(limit = 8) {
    return await api.get(`/lawyers?featured=true&limit=${limit}&sort=rating`)
  }

  async getRecommendedLawyers(params = {}) {
    return await api.get('/lawyers/recommended', { params })
  }

  async getTopRatedLawyers(limit = 6) {
    return await api.get(`/lawyers?minRating=4.5&limit=${limit}&sort=rating`)
  }

  // Lawyer verification and approval
  async getApprovalStatus() {
    return await api.get('/lawyers/approval-status')
  }

  async submitForApproval() {
    return await api.post('/lawyers/submit-approval')
  }

  // Analytics and insights
  async getProfileAnalytics(dateRange = {}) {
    const params = new URLSearchParams(dateRange)
    return await api.get(`/lawyers/analytics?${params.toString()}`)
  }

  async getProfileViews(dateRange = {}) {
    const params = new URLSearchParams(dateRange)
    return await api.get(`/lawyers/profile-views?${params.toString()}`)
  }

  // Bookings and consultations
  async getBookings(params = {}) {
    const queryParams = new URLSearchParams(params)
    return await api.get(`/lawyers/bookings?${queryParams.toString()}`)
  }

  async updateBookingStatus(bookingId, status) {
    return await api.put(`/lawyers/bookings/${bookingId}/status`, { status })
  }

  // Specialization and expertise
  async getSpecializations() {
    return await api.get('/lawyers/specializations')
  }

  async updateSpecializations(specializations) {
    return await api.put('/lawyers/specializations', { specializations })
  }

  // Location and practice areas
  async getCities() {
    return await api.get('/cities')
  }

  async getCourts(cityId) {
    const params = cityId ? `?cityId=${cityId}` : ''
    return await api.get(`/courts${params}`)
  }

  // Public profile methods
  async getPublicProfile(lawyerId) {
    return await api.get(`/lawyers/${lawyerId}/public`)
  }

  async contactLawyer(lawyerId, contactData) {
    return await api.post(`/lawyers/${lawyerId}/contact`, contactData)
  }

  async requestConsultation(lawyerId, consultationData) {
    return await api.post(`/lawyers/${lawyerId}/consultation`, consultationData)
  }

  // Search filters and suggestions
  async getSearchSuggestions(query) {
    return await api.get(`/lawyers/search/suggestions?q=${encodeURIComponent(query)}`)
  }

  async getPopularSearches() {
    return await api.get('/lawyers/search/popular')
  }

  // Comparison features
  async compareLawyers(lawyerIds) {
    const ids = Array.isArray(lawyerIds) ? lawyerIds.join(',') : lawyerIds
    return await api.get(`/lawyers/compare?ids=${ids}`)
  }

  // Nearby lawyers based on location
  async getNearbyLawyers(coordinates, radius = 10) {
    const { latitude, longitude } = coordinates
    return await api.get(`/lawyers/nearby?lat=${latitude}&lng=${longitude}&radius=${radius}`)
  }

  // Professional credentials verification
  async verifyCredentials(credentialData) {
    return await api.post('/lawyers/verify-credentials', credentialData)
  }

  async getCredentialStatus() {
    return await api.get('/lawyers/credentials/status')
  }

  // Pricing and fees
  async updateFees(feesData) {
    return await api.put('/lawyers/fees', feesData)
  }

  async getFeesStructure() {
    return await api.get('/lawyers/fees')
  }

  // Languages and communication
  async updateLanguages(languages) {
    return await api.put('/lawyers/languages', { languages })
  }

  async getLanguageOptions() {
    return await api.get('/lawyers/languages/options')
  }

  // Awards and achievements
  async updateAchievements(achievements) {
    return await api.put('/lawyers/achievements', { achievements })
  }

  async getAchievements() {
    return await api.get('/lawyers/achievements')
  }

  // Client testimonials
  async getTestimonials(lawyerId) {
    return await api.get(`/lawyers/${lawyerId}/testimonials`)
  }

  async addTestimonial(lawyerId, testimonialData) {
    return await api.post(`/lawyers/${lawyerId}/testimonials`, testimonialData)
  }

  // Professional memberships
  async updateMemberships(memberships) {
    return await api.put('/lawyers/memberships', { memberships })
  }

  async getMemberships() {
    return await api.get('/lawyers/memberships')
  }

  // Education and qualifications
  async updateEducation(education) {
    return await api.put('/lawyers/education', { education })
  }

  async getEducation() {
    return await api.get('/lawyers/education')
  }

  // Practice history
  async updatePracticeHistory(history) {
    return await api.put('/lawyers/practice-history', { history })
  }

  async getPracticeHistory() {
    return await api.get('/lawyers/practice-history')
  }
}

const lawyersService = new LawyersService()
export default lawyersService



