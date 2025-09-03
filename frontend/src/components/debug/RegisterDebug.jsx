import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser } from '../../store/slices/authSlice'
import { selectIsLoading, selectError } from '../../store/slices/authSlice'

const RegisterDebug = () => {
  const dispatch = useDispatch()
  const isLoading = useSelector(selectIsLoading)
  const error = useSelector(selectError)
  
  const [formData, setFormData] = useState({
    name: 'Test User',
    email: 'testuser2@example.com',
    phone: '+9876543211',
    password: 'Test123!',
    role: 'client'
  })

  const handleRegister = async () => {
    try {
      console.log('🔐 Attempting registration with:', formData)
      const result = await dispatch(registerUser(formData)).unwrap()
      console.log('✅ Registration successful:', result)
    } catch (error) {
      console.error('❌ Registration failed:', error)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <h3 className="text-lg font-bold mb-4">🔍 Registration Debug</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Phone:</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Role:</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            className="w-full p-2 border rounded"
          >
            <option value="client">Client</option>
            <option value="lawyer">Lawyer</option>
          </select>
        </div>
        
        <button
          onClick={handleRegister}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Registering...' : 'Test Registration'}
        </button>
        
        <div className="mt-4 space-y-2">
          <div><strong>Is Loading:</strong> {isLoading ? '⏳ Yes' : '✅ No'}</div>
          <div><strong>Error:</strong> {error || 'None'}</div>
        </div>
      </div>
    </div>
  )
}

export default RegisterDebug
