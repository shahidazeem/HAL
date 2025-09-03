import React, { useState, useEffect } from 'react'
import { 
  FaSearch, 
  FaFilter, 
  FaEye, 
  FaEdit, 
  FaTrash, 
  FaDownload, 
  FaFileAlt,
  FaUser,
  FaUserTie,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaDollarSign,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle
} from 'react-icons/fa'

const CaseManagementPage = () => {
  const [cases, setCases] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [selectedCase, setSelectedCase] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  // Mock data
  useEffect(() => {
    const mockCases = [
      {
        id: 1,
        title: 'Contract Dispute - ABC Corp',
        caseNumber: 'CASE-2024-001',
        client: 'John Doe',
        lawyer: 'Sarah Johnson',
        category: 'Contract Law',
        status: 'active',
        priority: 'high',
        filedDate: '2024-01-15',
        lastUpdate: '2024-01-20',
        nextHearing: '2024-01-25',
        court: 'District Court',
        location: 'New York',
        estimatedValue: 50000,
        documents: 12,
        messages: 45
      },
      {
        id: 2,
        title: 'Property Dispute - Smith Estate',
        caseNumber: 'CASE-2024-002',
        client: 'Alice Brown',
        lawyer: 'Michael Chen',
        category: 'Property Law',
        status: 'pending',
        priority: 'medium',
        filedDate: '2024-01-10',
        lastUpdate: '2024-01-18',
        nextHearing: '2024-01-30',
        court: 'Property Court',
        location: 'Los Angeles',
        estimatedValue: 150000,
        documents: 8,
        messages: 23
      },
      {
        id: 3,
        title: 'Employment Issue - Tech Startup',
        caseNumber: 'CASE-2024-003',
        client: 'Bob Wilson',
        lawyer: 'Emily Rodriguez',
        category: 'Employment Law',
        status: 'completed',
        priority: 'low',
        filedDate: '2024-01-05',
        lastUpdate: '2024-01-15',
        nextHearing: null,
        court: 'Labor Court',
        location: 'San Francisco',
        estimatedValue: 25000,
        documents: 15,
        messages: 67
      }
    ]
    setCases(mockCases)
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'completed': return 'text-blue-600 bg-blue-100'
      case 'cancelled': return 'text-red-600 bg-red-100'
      case 'on_hold': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Contract Law': return 'text-purple-600 bg-purple-100'
      case 'Property Law': return 'text-blue-600 bg-blue-100'
      case 'Employment Law': return 'text-green-600 bg-green-100'
      case 'Criminal Law': return 'text-red-600 bg-red-100'
      case 'Family Law': return 'text-pink-600 bg-pink-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const filteredCases = cases.filter(case_ => {
    const matchesSearch = case_.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.lawyer.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || case_.status === filterStatus
    const matchesCategory = filterCategory === 'all' || case_.category === filterCategory
    return matchesSearch && matchesStatus && matchesCategory
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <FaCheckCircle className="h-4 w-4 text-green-500" />
      case 'pending': return <FaClock className="h-4 w-4 text-yellow-500" />
      case 'completed': return <FaCheckCircle className="h-4 w-4 text-blue-500" />
      case 'cancelled': return <FaTimesCircle className="h-4 w-4 text-red-500" />
      case 'on_hold': return <FaExclamationTriangle className="h-4 w-4 text-gray-500" />
      default: return <FaClock className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Case Management</h2>
          <p className="text-gray-600">Oversee all cases in the system</p>
        </div>
        <div className="flex space-x-3">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2">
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
              <p className="text-sm font-medium text-gray-600">Active Cases</p>
              <p className="text-3xl font-bold text-green-600">
                {cases.filter(c => c.status === 'active').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FaCheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Cases</p>
              <p className="text-3xl font-bold text-yellow-600">
                {cases.filter(c => c.status === 'pending').length}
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
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-blue-600">
                {cases.filter(c => c.status === 'completed').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FaFileAlt className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Cases</p>
              <p className="text-3xl font-bold text-gray-900">{cases.length}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-lg">
              <FaFileAlt className="h-6 w-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search cases..."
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
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="on_hold">On Hold</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="Contract Law">Contract Law</option>
            <option value="Property Law">Property Law</option>
            <option value="Employment Law">Employment Law</option>
            <option value="Criminal Law">Criminal Law</option>
            <option value="Family Law">Family Law</option>
          </select>
          
          <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center justify-center space-x-2">
            <FaFilter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Case
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parties
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Hearing
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCases.map((case_) => (
                <tr key={case_.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{case_.title}</div>
                      <div className="text-sm text-gray-500">{case_.caseNumber}</div>
                      <div className="text-sm text-gray-500">{case_.court}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <FaUser className="h-3 w-3 text-gray-400" />
                        <span className="text-sm text-gray-900">{case_.client}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FaUserTie className="h-3 w-3 text-gray-400" />
                        <span className="text-sm text-gray-500">{case_.lawyer}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(case_.category)}`}>
                      {case_.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(case_.status)}
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(case_.status)}`}>
                        {case_.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(case_.priority)}`}>
                      {case_.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {case_.nextHearing ? (
                        <div className="flex items-center space-x-2">
                          <FaCalendarAlt className="h-3 w-3 text-gray-400" />
                          <span>{case_.nextHearing}</span>
                        </div>
                      ) : (
                        <span className="text-gray-500">No hearing scheduled</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedCase(case_)
                          setShowDetailsModal(true)
                        }}
                        className="text-blue-600 hover:text-blue-900" 
                        title="View Details"
                      >
                        <FaEye className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900" title="Edit Case">
                        <FaEdit className="h-4 w-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-900" title="Delete Case">
                        <FaTrash className="h-4 w-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900" title="Download Documents">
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

      {/* Case Details Modal */}
      {showDetailsModal && selectedCase && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Case Details</h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimesCircle className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Case Title</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.title}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Case Number</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.caseNumber}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Client</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.client}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Lawyer</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.lawyer}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(selectedCase.category)}`}>
                    {selectedCase.category}
                  </span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedCase.status)}`}>
                    {selectedCase.status}
                  </span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Priority</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(selectedCase.priority)}`}>
                    {selectedCase.priority}
                  </span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Court</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.court}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Location</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.location}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Estimated Value</label>
                  <p className="mt-1 text-sm text-gray-900">${selectedCase.estimatedValue.toLocaleString()}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Filed Date</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.filedDate}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Update</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedCase.lastUpdate}</p>
                </div>
                
                {selectedCase.nextHearing && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Next Hearing</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedCase.nextHearing}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Documents</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedCase.documents}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Messages</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedCase.messages}</p>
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
                <button
                  onClick={() => {
                    // Handle edit case
                    setShowDetailsModal(false)
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Edit Case
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CaseManagementPage
