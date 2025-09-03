import React, { useEffect, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa'
import toast from 'react-hot-toast'

const EmailVerificationPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [verificationStatus, setVerificationStatus] = useState('pending') // pending, success, error
  const [isResending, setIsResending] = useState(false)
  
  const token = searchParams.get('token')
  const email = searchParams.get('email')

  useEffect(() => {
    if (token) {
      verifyEmail(token)
    }
  }, [token])

  const verifyEmail = async (verificationToken) => {
    try {
      // TODO: Implement email verification API call
      console.log('Verifying email with token:', verificationToken)
      
      // Simulate API call
      setTimeout(() => {
        setVerificationStatus('success')
        toast.success('Email verified successfully!')
        setTimeout(() => {
          navigate('/login')
        }, 3000)
      }, 2000)
    } catch (error) {
      setVerificationStatus('error')
      toast.error('Email verification failed')
    }
  }

  const resendVerificationEmail = async () => {
    if (!email) {
      toast.error('Email address not found')
      return
    }

    setIsResending(true)
    try {
      // TODO: Implement resend verification email API call
      console.log('Resending verification email to:', email)
      
      // Simulate API call
      setTimeout(() => {
        setIsResending(false)
        toast.success('Verification email sent! Please check your inbox.')
      }, 1000)
    } catch (error) {
      setIsResending(false)
      toast.error('Failed to resend verification email')
    }
  }

  if (!token && !email) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <div className="text-center">
              <FaTimesCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Invalid Verification Link</h2>
              <p className="text-gray-600 mb-6">
                The email verification link is invalid or has expired.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Register Again
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            {/* Verification in progress */}
            {verificationStatus === 'pending' && token && (
              <>
                <FaSpinner className="mx-auto h-12 w-12 text-blue-500 animate-spin mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Verifying Email</h2>
                <p className="text-gray-600">
                  Please wait while we verify your email address...
                </p>
              </>
            )}

            {/* Verification successful */}
            {verificationStatus === 'success' && (
              <>
                <FaCheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Email Verified!</h2>
                <p className="text-gray-600 mb-6">
                  Your email has been successfully verified. You will be redirected to the login page in a moment.
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                >
                  Continue to Login
                </Link>
              </>
            )}

            {/* Verification failed */}
            {verificationStatus === 'error' && (
              <>
                <FaTimesCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Failed</h2>
                <p className="text-gray-600 mb-6">
                  We couldn't verify your email address. The link may have expired or is invalid.
                </p>
                {email && (
                  <button
                    onClick={resendVerificationEmail}
                    disabled={isResending}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed mr-3"
                  >
                    {isResending ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                )}
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Register Again
                </Link>
              </>
            )}

            {/* No token, just waiting for verification */}
            {!token && email && (
              <>
                <div className="mx-auto h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <FaSpinner className="h-6 w-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Check Your Email</h2>
                <p className="text-gray-600 mb-6">
                  We've sent a verification link to <strong>{email}</strong>. 
                  Please check your inbox and click the link to verify your account.
                </p>
                <div className="space-y-3">
                  <button
                    onClick={resendVerificationEmail}
                    disabled={isResending}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isResending ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                  <Link
                    to="/login"
                    className="block text-center text-sm text-blue-600 hover:text-blue-500"
                  >
                    Back to Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmailVerificationPage




