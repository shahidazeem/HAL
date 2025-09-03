import React, { useState, useEffect } from 'react'
import { 
  FaSearch, 
  FaFilter, 
  FaEye, 
  FaCheck, 
  FaTimes, 
  FaDownload, 
  FaFileAlt,
  FaUserTie,
  FaGraduationCap,
  FaBriefcase,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaExclamationTriangle,
  FaChartLine
} from 'react-icons/fa'
import dashboardService from '../../services/dashboardService'
import { toast } from 'react-hot-toast'

const LawyerVerificationPage = () => {
  const [lawyers, setLawyers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedLawyer, setSelectedLawyer] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showVerificationModal, setShowVerificationModal] = useState(false)
  const [verificationAction, setVerificationAction] = useState('')
  const [verificationReason, setVerificationReason] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Fetch real data from API
  const fetchLawyers = async () => {
    try {
      setIsLoading(true)
      const response = await dashboardService.getAllLawyers({
        page: 1,
        limit: 50
      })
      setLawyers(response.data.data.lawyers)
    } catch (error) {
      console.error('Error fetching lawyers:', error)
      toast.error('Failed to load lawyers')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLawyers()
  }, [])

  const getStatusColor = (isApproved) => {
    if (isApproved) return 'text-green-600 bg-green-100'
    return 'text-yellow-600 bg-yellow-100'
  }

  const getStatusText = (isApproved) => {
    return isApproved ? 'Approved' : 'Pending'
  }

  const filteredLawyers = lawyers.filter(lawyer => {
    const lawyerName = lawyer.userId?.name || ''
    const lawyerEmail = lawyer.userId?.email || ''
    const specialization = lawyer.serviceTypes?.join(', ') || ''
    
    const matchesSearch = lawyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lawyerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         specialization.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'approved' && lawyer.isApproved) ||
                         (filterStatus === 'pending' && !lawyer.isApproved)
    
    return matchesSearch && matchesStatus
  })

  const handleVerification = (lawyerId, action) => {
    setVerificationAction(action)
    setSelectedLawyer(lawyers.find(l => l._id === lawyerId))
    setShowVerificationModal(true)
  }

  const confirmVerification = async () => {
    if (!selectedLawyer || !verificationAction) return
    
    setIsLoading(true)
    try {
      if (verificationAction === 'approve') {
        await dashboardService.approveLawyer(selectedLawyer._id, verificationReason)
        toast.success('Lawyer approved successfully!')
      } else {
        if (!verificationReason.trim()) {
          toast.error('Please provide a reason for rejection')
          setIsLoading(false)
          return
        }
        await dashboardService.rejectLawyer(selectedLawyer._id, verificationReason)
        toast.success('Lawyer rejected successfully!')
      }
      
      // Refresh the lawyers list
      await fetchLawyers()
      
      setShowVerificationModal(false)
      setVerificationAction('')
      setVerificationReason('')
      setSelectedLawyer(null)
      
    } catch (error) {
      console.error('Error processing verification:', error)
      toast.error('Error processing verification. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportReport = () => {
    const csvContent = [
      ['Name', 'Email', 'Specialization', 'Status', 'Experience', 'Submitted Date'],
      ...lawyers.map(lawyer => [
        lawyer.userId?.name || '',
        lawyer.userId?.email || '',
        lawyer.serviceTypes?.join(', ') || '',
        getStatusText(lawyer.isApproved),
        `${lawyer.experienceYears} years`,
        new Date(lawyer.createdAt).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'lawyer-verification-report.csv'
    a.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('Verification report exported successfully!')
  }

  const handleDownloadDocument = (lawyer, documentName) => {
    // Simulate document download
    toast.info(`Downloading ${documentName} for ${lawyer.userId?.name}...`)
  }

  const getStatusIcon = (isApproved) => {
    if (isApproved) return <FaCheck className="h-4 w-4 text-green-500" />
    return <FaClock className="h-4 w-4 text-yellow-500" />
  }

  if (isLoading && lawyers.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading lawyers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Lawyer Verification</h2>
          <p className="text-gray-600">Review and approve lawyer applications</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleExportReport}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
          >
            <FaDownload className="h-4 w-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">
                {lawyers.filter(l => !l.isApproved).length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <FaClock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-3xl font-bold text-green-600">
                {lawyers.filter(l => l.isApproved).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FaCheck className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-3xl font-bold text-gray-900">{lawyers.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FaUserTie className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approval Rate</p>
              <p className="text-3xl font-bold text-purple-600">
                {lawyers.length > 0 ? Math.round((lawyers.filter(l => l.isApproved).length / lawyers.length) * 100) : 0}%
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaChartLine className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search lawyers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
            <FaSearch className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
          </select>
          
          <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center justify-center space-x-2">
            <FaFilter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Lawyers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lawyer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Specialization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Experience
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLawyers.map((lawyer) => (
                <tr key={lawyer._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                          <FaUserTie className="h-5 w-5 text-gray-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{lawyer.userId?.name}</div>
                        <div className="text-sm text-gray-500">{lawyer.userId?.email}</div>
                        <div className="text-sm text-gray-500">{lawyer.userId?.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{lawyer.serviceTypes?.join(', ')}</div>
                    <div className="text-sm text-gray-500">{lawyer.cities?.map(city => city.name).join(', ')}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(lawyer.isApproved)}
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lawyer.isApproved)}`}>
                        {getStatusText(lawyer.isApproved)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{lawyer.experienceYears} years</div>
                    <div className="text-sm text-gray-500">{lawyer.education?.map(edu => edu.degree).join(', ')}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(lawyer.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedLawyer(lawyer)
                          setShowDetailsModal(true)
                        }}
                        className="text-blue-600 hover:text-blue-900" 
                        title="View Details"
                      >
                        <FaEye className="h-4 w-4" />
                      </button>
                      
                      {!lawyer.isApproved && (
                        <>
                          <button 
                            onClick={() => handleVerification(lawyer._id, 'approve')}
                            className="text-green-600 hover:text-green-900" 
                            title="Approve"
                          >
                            <FaCheck className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleVerification(lawyer._id, 'reject')}
                            className="text-red-600 hover:text-red-900" 
                            title="Reject"
                          >
                            <FaTimes className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      
                      <button 
                        onClick={() => handleDownloadDocument(lawyer, 'Documents')}
                        className="text-gray-600 hover:text-gray-900" 
                        title="Download Documents"
                      >
                        <FaDownload className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lawyer Details Modal */}
      {showDetailsModal && selectedLawyer && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Lawyer Details</h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.userId?.name}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.userId?.email}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.userId?.phone}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Specialization</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.serviceTypes?.join(', ')}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Experience</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.experienceYears} years</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Education</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedLawyer.education?.map(edu => `${edu.degree} from ${edu.institution} (${edu.year})`).join(', ')}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bar Council Number</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.barCouncilNumber}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Cities</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.cities?.map(city => city.name).join(', ')}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Documents</label>
                  <div className="mt-1 space-y-1">
                    {selectedLawyer.documents?.map((doc, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm text-gray-900">
                        <FaFileAlt className="h-4 w-4 text-gray-500" />
                        <span>{doc.originalName}</span>
                        <button className="text-blue-600 hover:text-blue-800">
                          <FaDownload className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                {!selectedLawyer.isApproved && (
                  <>
                    <button
                      onClick={() => {
                        handleVerification(selectedLawyer._id, 'approve')
                        setShowDetailsModal(false)
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        handleVerification(selectedLawyer._id, 'reject')
                        setShowDetailsModal(false)
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Verification Modal */}
      {showVerificationModal && selectedLawyer && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {verificationAction === 'approve' ? 'Approve' : 'Reject'} Lawyer
                </h3>
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Lawyer Name</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.userId?.name}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Specialization</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLawyer.serviceTypes?.join(', ')}</p>
                </div>
                
                {verificationAction === 'reject' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Reason for Rejection</label>
                    <textarea
                      value={verificationReason}
                      onChange={(e) => setVerificationReason(e.target.value)}
                      rows={3}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Please provide a reason for rejection..."
                    />
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmVerification}
                  disabled={isLoading || (verificationAction === 'reject' && !verificationReason.trim())}
                  className={`px-4 py-2 text-white rounded-md disabled:opacity-50 ${
                    verificationAction === 'approve' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {isLoading ? 'Processing...' : verificationAction === 'approve' ? 'Approve' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LawyerVerificationPage
