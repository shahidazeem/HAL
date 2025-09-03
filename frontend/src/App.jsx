import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'

// Import components
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import LoadingSpinner from './components/ui/LoadingSpinner'
import ProtectedRoute from './components/auth/ProtectedRoute'
import ScrollToTop from './components/ui/ScrollToTop'
import FloatingChatButton from './components/chat/FloatingChatButton'

// Import pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import EmailVerificationPage from './pages/auth/EmailVerificationPage'
import LawyersPage from './pages/lawyers/LawyersPage'
// import LawyerProfilePage from './pages/lawyers/LawyerProfilePage'
import ClientDashboard from './pages/client/ClientDashboard'
import LawyerDashboard from './pages/lawyer/LawyerDashboard'
import AdminDashboard from './pages/admin/AdminDashboard'
import CasesPage from './pages/cases/CasesPage'
import CaseDetailsPage from './pages/cases/CaseDetailsPage'
import CreateCasePage from './pages/cases/CreateCasePage'
import ChatPage from './pages/chat/ChatPage'
import ProfilePage from './pages/profile/ProfilePage'
import LawyerProfileSetupPage from './pages/lawyer/LawyerProfileSetupPage'
import LawyerProfilePage from './pages/lawyer/LawyerProfilePage'
import EnhancedLawyerProfilePage from './pages/lawyers/EnhancedLawyerProfilePage'
import LawyerCasesPage from './pages/lawyer/LawyerCasesPage'
import LawyerBillingPage from './pages/lawyer/LawyerBillingPage'
import LawyerClientsPage from './pages/lawyer/LawyerClientsPage'
import NotFoundPage from './pages/NotFoundPage'

// Import Redux actions
import { getCurrentUser, initializeAuth } from './store/slices/authSlice'
import { selectIsAuthenticated, selectIsLoading, selectUser } from './store/slices/authSlice'

// Import services
import socketService from './services/socketService'

function App() {
  const dispatch = useDispatch()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isLoading = useSelector(selectIsLoading)
  const user = useSelector(selectUser)

  useEffect(() => {
    // Initialize authentication state on app startup
    dispatch(initializeAuth())
  }, [dispatch])

  useEffect(() => {
    // Handle authenticated state changes
    if (isAuthenticated) {
      // Connect to socket if authenticated
      if (!socketService.isSocketConnected()) {
        socketService.connect()
      }
    }

    // Cleanup socket on unmount
    return () => {
      if (socketService.isSocketConnected()) {
        socketService.disconnect()
      }
    }
  }, [isAuthenticated])

  // Show loading spinner while checking authentication
  if (isLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <ScrollToTop />
      <Navbar />
      
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/lawyers" element={<LawyersPage />} />
          <Route path="/lawyers/:id" element={<EnhancedLawyerProfilePage />} />
          
          {/* Auth Routes */}
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to={getDashboardRoute(user?.role)} replace /> : <LoginPage />
            } 
          />
          <Route 
            path="/register" 
            element={
              isAuthenticated ? <Navigate to={getDashboardRoute(user?.role)} replace /> : <RegisterPage />
            } 
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<EmailVerificationPage />} />
          
          {/* Protected Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          
          {/* Client Routes */}
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cases"
            element={
              <ProtectedRoute allowedRoles={['client', 'lawyer']}>
                <CasesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cases/new"
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <CreateCasePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cases/:id"
            element={
              <ProtectedRoute allowedRoles={['client', 'lawyer', 'admin']}>
                <CaseDetailsPage />
              </ProtectedRoute>
            }
          />
          
          {/* Lawyer Routes */}
          <Route
            path="/lawyer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <LawyerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyer/profile-setup"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <LawyerProfileSetupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyer/profile"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <LawyerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyer/cases"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <LawyerCasesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyer/billing"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <LawyerBillingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyer/clients"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <LawyerClientsPage />
              </ProtectedRoute>
            }
          />
          
          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          {/* Chat Routes */}
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat/:caseId"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          
          {/* Catch all route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      
      <Footer />
      
      {/* Floating Chat Button */}
      <FloatingChatButton />
      
      {/* Global Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '500',
          },
          success: {
            duration: 3000,
            style: {
              background: '#10b981',
            },
          },
          error: {
            duration: 5000,
            style: {
              background: '#ef4444',
            },
          },
          loading: {
            style: {
              background: '#3b82f6',
            },
          },
        }}
      />
    </div>
  )
}

// Helper function to determine dashboard route based on user role
function getDashboardRoute(role) {
  switch (role) {
    case 'client':
      return '/client/dashboard'
    case 'lawyer':
      return '/lawyer/dashboard'
    case 'admin':
      return '/admin/dashboard'
    default:
      return '/'
  }
}

export default App


