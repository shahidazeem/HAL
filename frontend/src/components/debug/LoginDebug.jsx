import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser } from '../../store/slices/authSlice'
import { selectIsAuthenticated, selectUser, selectIsLoading, selectError } from '../../store/slices/authSlice'

const LoginDebug = () => {
  const dispatch = useDispatch()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectUser)
  const isLoading = useSelector(selectIsLoading)
  const error = useSelector(selectError)
  
  const [credentials, setCredentials] = useState({
    email: 'admin@legalconnect.com',
    password: 'Admin123!'
  })

  const handleLogin = async () => {
    try {
      console.log('🔐 Attempting login with:', credentials)
      const result = await dispatch(loginUser(credentials)).unwrap()
      console.log('✅ Login successful:', result)
    } catch (error) {
      console.error('❌ Login failed:', error)
    }
  }

  const handleInputChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <h3 className="text-lg font-bold mb-4">🔍 Login Debug</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email:</label>
          <input
            type="email"
            name="email"
            value={credentials.email}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Password:</label>
          <input
            type="password"
            name="password"
            value={credentials.password}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Logging in...' : 'Test Login'}
        </button>
        
        <div className="mt-4 space-y-2">
          <div><strong>Is Authenticated:</strong> {isAuthenticated ? '✅ Yes' : '❌ No'}</div>
          <div><strong>Is Loading:</strong> {isLoading ? '⏳ Yes' : '✅ No'}</div>
          <div><strong>Error:</strong> {error || 'None'}</div>
          <div><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'None'}</div>
        </div>
      </div>
    </div>
  )
}

export default LoginDebug
