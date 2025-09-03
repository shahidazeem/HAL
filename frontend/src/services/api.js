import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies in requests
})

// Request interceptor for logging and common headers
api.interceptors.request.use(
  (config) => {
    // Log requests in development
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data,
      })
    }

    // Add timestamp to prevent caching issues
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      }
    }

    return config
  },
  (error) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for logging and error handling
api.interceptors.response.use(
  (response) => {
    // Log responses in development
    if (import.meta.env.DEV) {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response.data,
      })
    }

    return response
  },
  (error) => {
    // Log errors
    console.error('API Response Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data,
    })

    // Handle specific error cases
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response

      switch (status) {
        case 400:
          console.error('Bad Request:', data.message)
          break
        case 401:
          console.error('Unauthorized:', data.message)
          // Don't redirect here - let the auth service handle it
          break
        case 403:
          console.error('Forbidden:', data.message)
          break
        case 404:
          console.error('Not Found:', data.message)
          break
        case 422:
          console.error('Validation Error:', data.message, data.errors)
          break
        case 429:
          console.error('Rate Limit Exceeded:', data.message)
          break
        case 500:
          console.error('Server Error:', data.message)
          break
        default:
          console.error('API Error:', data.message || 'Unknown error')
      }
    } else if (error.request) {
      // Network error
      console.error('Network Error: No response received', error.request)
    } else {
      // Request setup error
      console.error('Request Error:', error.message)
    }

    return Promise.reject(error)
  }
)

// Helper function to create FormData for file uploads
export const createFormData = (data) => {
  const formData = new FormData()

  Object.keys(data).forEach((key) => {
    const value = data[key]

    if (value instanceof File) {
      formData.append(key, value)
    } else if (value instanceof FileList) {
      Array.from(value).forEach((file, index) => {
        formData.append(`${key}[${index}]`, file)
      })
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach((subKey) => {
            formData.append(`${key}[${index}][${subKey}]`, item[subKey])
          })
        } else {
          formData.append(`${key}[${index}]`, item)
        }
      })
    } else if (typeof value === 'object' && value !== null) {
      Object.keys(value).forEach((subKey) => {
        formData.append(`${key}[${subKey}]`, value[subKey])
      })
    } else if (value !== null && value !== undefined) {
      formData.append(key, value)
    }
  })

  return formData
}

// Helper function for file upload with progress
export const uploadWithProgress = (url, data, onProgress = () => {}) => {
  const formData = createFormData(data)

  return api.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      )
      onProgress(percentCompleted)
    },
  })
}

// Helper function for downloading files
export const downloadFile = async (url, filename) => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    })

    // Create blob link to download
    const blob = new Blob([response.data])
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = filename || 'download'
    
    // Trigger download
    document.body.appendChild(link)
    link.click()
    
    // Cleanup
    document.body.removeChild(link)
    window.URL.revokeObjectURL(link.href)

    return response
  } catch (error) {
    console.error('Download failed:', error)
    throw error
  }
}

// Helper function for retry logic
export const retryRequest = async (requestFn, maxRetries = 3, delay = 1000) => {
  let lastError

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn()
    } catch (error) {
      lastError = error
      
      // Don't retry on certain error codes
      if (error.response?.status >= 400 && error.response?.status < 500) {
        throw error
      }

      // Wait before retrying
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }

  throw lastError
}

// Common API methods
export const apiMethods = {
  get: (url, config) => api.get(url, config),
  post: (url, data, config) => api.post(url, data, config),
  put: (url, data, config) => api.put(url, data, config),
  patch: (url, data, config) => api.patch(url, data, config),
  delete: (url, config) => api.delete(url, config),
  upload: uploadWithProgress,
  download: downloadFile,
  retry: retryRequest,
}

export default api



