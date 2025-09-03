import api from './api'

class AuthService {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials)
    
    if (response.data.success) {
      // Store tokens
      localStorage.setItem('accessToken', response.data.data.accessToken)
      localStorage.setItem('refreshToken', response.data.data.refreshToken)
      
      // Set default authorization header
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.data.accessToken}`
    }
    
    return response
  }

  async register(userData) {
    return await api.post('/auth/register', userData)
  }

  async logout() {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Continue with logout even if server request fails
      console.error('Logout request failed:', error)
    }
    
    // Clear local storage
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    
    // Remove authorization header
    delete api.defaults.headers.common['Authorization']
    
    return { data: { success: true } }
  }

  async logoutFromAllDevices() {
    try {
      await api.post('/auth/logout-all')
    } catch (error) {
      console.error('Logout all devices failed:', error)
    }
    
    // Clear local storage
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    
    // Remove authorization header
    delete api.defaults.headers.common['Authorization']
    
    return { data: { success: true } }
  }

  async getCurrentUser() {
    return await api.get('/auth/me')
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken')
    
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    try {
      const response = await api.post('/auth/refresh', {}, {
        headers: {
          'Authorization': `Bearer ${refreshToken}`
        }
      })

      if (response.data.success) {
        // Update stored tokens
        localStorage.setItem('accessToken', response.data.data.accessToken)
        localStorage.setItem('refreshToken', response.data.data.refreshToken)
        
        // Update authorization header
        api.defaults.headers.common['Authorization'] = `Bearer ${response.data.data.accessToken}`
      }

      return response
    } catch (error) {
      // If refresh fails, clear tokens
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      delete api.defaults.headers.common['Authorization']
      throw error
    }
  }

  async verifyEmail(token) {
    return await api.get(`/auth/verify-email?token=${token}`)
  }

  async resendVerificationEmail(email) {
    return await api.post('/auth/resend-verification', { email })
  }

  async forgotPassword(email) {
    return await api.post('/auth/forgot-password', { email })
  }

  async resetPassword(resetData) {
    return await api.post('/auth/reset-password', resetData)
  }

  async changePassword(passwordData) {
    return await api.put('/auth/change-password', passwordData)
  }

  async updateProfile(profileData) {
    return await api.put('/auth/profile', profileData)
  }

  async deleteAccount(password) {
    return await api.delete('/auth/account', { data: { password } })
  }

  // Utility methods
  getAccessToken() {
    return localStorage.getItem('accessToken')
  }

  getRefreshToken() {
    return localStorage.getItem('refreshToken')
  }

  isAuthenticated() {
    const token = this.getAccessToken()
    return !!token && !this.isTokenExpired(token)
  }

  isTokenExpired(token) {
    if (!token) return true
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const currentTime = Date.now() / 1000
      return payload.exp < currentTime
    } catch (error) {
      return true
    }
  }

  getUserFromToken(token = null) {
    const accessToken = token || this.getAccessToken()
    if (!accessToken) return null
    
    try {
      const payload = JSON.parse(atob(accessToken.split('.')[1]))
      return {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
        exp: payload.exp,
        iat: payload.iat
      }
    } catch (error) {
      return null
    }
  }

  // Initialize auth state on app start
  initializeAuth() {
    const token = this.getAccessToken()
    if (token && !this.isTokenExpired(token)) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      return true
    } else {
      // Token is expired or doesn't exist
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      delete api.defaults.headers.common['Authorization']
      return false
    }
  }

  // Setup token refresh interceptor
  setupTokenRefresh() {
    // Request interceptor to add token
    api.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken()
        if (token && !this.isTokenExpired(token)) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Response interceptor to handle token refresh
    api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config

        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          originalRequest.url !== '/auth/refresh'
        ) {
          originalRequest._retry = true

          try {
            await this.refreshToken()
            // Retry the original request with new token
            const token = this.getAccessToken()
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.logout()
            window.location.href = '/login'
            return Promise.reject(refreshError)
          }
        }

        return Promise.reject(error)
      }
    )
  }
}

const authService = new AuthService()

// Initialize auth and setup interceptors
authService.initializeAuth()
authService.setupTokenRefresh()

export default authService



