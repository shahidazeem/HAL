import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsAuthenticated, selectUser } from '../../store/slices/authSlice'

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectUser)
  const location = useLocation()

  if (!isAuthenticated) {
    // Redirect to login page with return url
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    // Redirect to unauthorized page or dashboard based on user role
    const redirectPath = user.role === 'client' ? '/client/dashboard' :
                        user.role === 'lawyer' ? '/lawyer/dashboard' :
                        user.role === 'admin' ? '/admin/dashboard' : '/'
    return <Navigate to={redirectPath} replace />
  }

  return children
}

export default ProtectedRoute



