import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { FaArrowLeft, FaCalendarAlt, FaFileAlt, FaComments, FaUser, FaGavel, FaClock, FaMapMarkerAlt, FaEdit, FaTrash } from 'react-icons/fa'
import { toast } from 'react-hot-toast'
import casesService from '../../services/casesService'
import api from '../../services/api'

const CaseDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [caseData, setCaseData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [showAddNoteModal, setShowAddNoteModal] = useState(false)
  const [selectedHearing, setSelectedHearing] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)

  useEffect(() => {
    fetchCaseData()
    // Get user role from localStorage or context
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    setUserRole(user.role)
  }, [id])

  const fetchCaseData = async () => {
    try {
      setLoading(true)
      const response = await casesService.getCaseById(id)
      setCaseData(response.data.data.case)
    } catch (error) {
      console.error('Error fetching case:', error)
      setError(error.response?.data?.message || 'Failed to fetch case details')
      toast.error('Failed to fetch case details')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCase = async () => {
    if (!window.confirm('Are you sure you want to delete this case? This action cannot be undone.')) {
      return
    }

    try {
      await casesService.deleteCase(id)
      toast.success('Case deleted successfully')
      // Navigate back to cases page based on user role
      if (userRole === 'lawyer') {
        navigate('/lawyer/cases')
      } else if (userRole === 'client') {
        navigate('/client/cases')
      } else {
        navigate('/cases')
      }
    } catch (error) {
      console.error('Error deleting case:', error)
      toast.error(error.response?.data?.message || 'Failed to delete case')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'accepted':
        return 'bg-blue-100 text-blue-800'
      case 'in_progress':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Not scheduled'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatDateTime = (dateString, timeString) => {
    if (!dateString) return 'Not scheduled'
    const date = new Date(dateString)
    const formattedDate = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    return timeString ? `${formattedDate} at ${timeString}` : formattedDate
  }

  // Helper function to safely render values
  const safeRender = (value, fallback = '') => {
    if (value === null || value === undefined) return fallback
    if (typeof value === 'object') return fallback
    return String(value)
  }

  // Add note to hearing
  const handleAddNote = async (e) => {
    e.preventDefault()
    if (!noteText.trim()) {
      toast.error('Please enter a note')
      return
    }

    try {
      setAddingNote(true)
      // Add note to hearing
      await casesService.addHearingNote(id, selectedHearing._id, { note: noteText })
      toast.success('Note added successfully')
      setNoteText('')
      setShowAddNoteModal(false)
      setSelectedHearing(null)
      // Refresh case data to show the new note
      fetchCaseData()
    } catch (error) {
      console.error('Error adding note:', error)
      toast.error(error.response?.data?.message || 'Failed to add note')
    } finally {
      setAddingNote(false)
    }
  }

  // Open add note modal
  const openAddNoteModal = (hearing) => {
    setSelectedHearing(hearing)
    setShowAddNoteModal(true)
  }

  // Close add note modal
  const closeAddNoteModal = () => {
    setShowAddNoteModal(false)
    setSelectedHearing(null)
    setNoteText('')
  }

  // Format hearing status
  const getHearingStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      case 'postponed':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading case details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link to="/cases" className="text-blue-600 hover:text-blue-500">
            Back to Cases
          </Link>
        </div>
      </div>
    )
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Case Not Found</h2>
          <p className="text-gray-600 mb-4">The case you're looking for doesn't exist.</p>
          <Link to="/cases" className="text-blue-600 hover:text-blue-500">
            Back to Cases
          </Link>
        </div>
      </div>
    )
  }

  // Determine back link based on user role
  const getBackLink = () => {
    if (userRole === 'lawyer') {
      return '/lawyer/cases'
    } else if (userRole === 'client') {
      return '/client/cases'
    } else {
      return '/cases'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Link to={getBackLink()} className="flex items-center text-blue-600 hover:text-blue-500 mb-4">
            <FaArrowLeft className="mr-2" />
            Back to Cases
          </Link>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{caseData.title}</h1>
              <p className="text-gray-600">Case #{caseData.caseNumber}</p>
            </div>
            <div className="flex space-x-2">
              {(userRole === 'lawyer' || userRole === 'admin') && (
                <Link
                  to={`/cases/${id}/edit`}
                  className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  <FaEdit className="mr-2" />
                  Edit
                </Link>
              )}
              {(userRole === 'lawyer' || userRole === 'admin' || userRole === 'client') && caseData.status !== 'completed' && caseData.status !== 'in_progress' && (
                <button
                  onClick={handleDeleteCase}
                  className="inline-flex items-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  <FaTrash className="mr-2" />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Case Details */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Case Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <p className="mt-1 text-gray-900">{safeRender(caseData.description, 'No description available')}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`mt-1 px-3 py-1 rounded-full text-sm ${getStatusColor(caseData.status)}`}>
                      {caseData.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Priority</label>
                    <span className={`mt-1 px-3 py-1 rounded-full text-sm ${
                      caseData.priority === 'high' ? 'bg-red-100 text-red-800' :
                      caseData.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {caseData.priority}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Case Type</label>
                    <p className="mt-1 text-gray-900">{safeRender(caseData.caseType, 'Not specified')}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Created</label>
                    <p className="mt-1 text-gray-900">{formatDate(caseData.createdAt)}</p>
                  </div>
                </div>

                {caseData.court && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Court</label>
                    <div className="mt-1 flex items-center text-gray-900">
                      <FaGavel className="mr-2" />
                      <span>{caseData.court.name} - {caseData.court.type}</span>
                    </div>
                    {caseData.court.address && (
                      <div className="mt-1 flex items-center text-gray-600">
                        <FaMapMarkerAlt className="mr-2" />
                        <span>
                          {typeof caseData.court.address === 'string' 
                            ? caseData.court.address 
                            : `${caseData.court.address.street || ''} ${caseData.court.address.zipCode || ''}`.trim()
                          }
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {caseData.nextHearingDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Next Hearing</label>
                    <div className="mt-1 flex items-center text-gray-900">
                      <FaCalendarAlt className="mr-2" />
                      <span>{formatDateTime(caseData.nextHearingDate, caseData.nextHearingTime)}</span>
                    </div>
                  </div>
                )}

                {caseData.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <p className="mt-1 text-gray-900">{safeRender(caseData.notes)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Hearings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">Hearing History</h2>
                <span className="text-sm text-gray-500">
                  {caseData.hearings ? caseData.hearings.length : 0} hearings
                </span>
              </div>
              
              {caseData.hearings && caseData.hearings.length > 0 ? (
                <div className="space-y-4">
                  {caseData.hearings.map((hearing) => (
                    <div key={hearing._id} className="border border-gray-200 rounded-lg p-4">
                      {/* Hearing Header */}
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center">
                          <FaCalendarAlt className="text-gray-400 mr-3" />
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-medium text-gray-900">{formatDate(hearing.date)}</p>
                              {hearing.time && (
                                <span className="text-sm text-gray-500">at {hearing.time}</span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-sm text-gray-600">{hearing.type}</span>
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getHearingStatusColor(hearing.status)}`}>
                                {hearing.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => openAddNoteModal(hearing)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Add Note
                        </button>
                      </div>

                                             {/* Hearing Details */}
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                         {hearing.court && (
                           <div>
                             <span className="text-sm font-medium text-gray-700">Court:</span>
                             <span className="text-sm text-gray-900 ml-2">{safeRender(hearing.court.name)}</span>
                           </div>
                         )}
                         {hearing.judge && (
                           <div>
                             <span className="text-sm font-medium text-gray-700">Judge:</span>
                             <span className="text-sm text-gray-900 ml-2">{safeRender(hearing.judge)}</span>
                           </div>
                         )}
                         {hearing.courtroom && (
                           <div>
                             <span className="text-sm font-medium text-gray-700">Room:</span>
                             <span className="text-sm text-gray-900 ml-2">{safeRender(hearing.courtroom)}</span>
                           </div>
                         )}
                         {hearing.outcome && (
                           <div>
                             <span className="text-sm font-medium text-gray-700">Outcome:</span>
                             <span className="text-sm text-gray-900 ml-2">{safeRender(hearing.outcome)}</span>
                           </div>
                         )}
                       </div>

                                             {/* Hearing Description */}
                       {hearing.description && (
                         <div className="mb-3">
                           <span className="text-sm font-medium text-gray-700">Description:</span>
                           <p className="text-sm text-gray-900 mt-1">{safeRender(hearing.description)}</p>
                         </div>
                       )}

                      {/* Hearing Notes */}
                      {hearing.hearingNotes && hearing.hearingNotes.length > 0 && (
                        <div className="border-t border-gray-200 pt-3">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Notes ({hearing.hearingNotes.length})</h4>
                          <div className="space-y-2">
                            {hearing.hearingNotes.map((note, index) => (
                              <div key={index} className="bg-gray-50 rounded p-3">
                                <div className="flex justify-between items-start">
                                  <p className="text-sm text-gray-900">{note.content}</p>
                                  <span className="text-xs text-gray-500 ml-2">
                                    {formatDate(note.createdAt)}
                                  </span>
                                </div>
                                {note.createdBy && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    Added by: {note.createdBy.name || 'Unknown'}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FaCalendarAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hearings scheduled</h3>
                  <p className="text-gray-500">Hearings will appear here once they are scheduled.</p>
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Documents</h2>
              {caseData.documents && caseData.documents.length > 0 ? (
                <div className="space-y-3">
                  {caseData.documents.map((doc) => (
                    <div key={doc._id} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                      <div className="flex items-center">
                        <FaFileAlt className="text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900">{doc.name || doc.originalName || 'Document'}</p>
                          <p className="text-sm text-gray-500">Uploaded: {formatDate(doc.uploadedAt || doc.createdAt)}</p>
                        </div>
                      </div>
                      <button className="text-blue-600 hover:text-blue-500">Download</button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No documents uploaded yet</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Client Information */}
            {caseData.clientId && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Client Information</h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="text-gray-900">{safeRender(caseData.clientId.name, 'Unknown')}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="text-gray-900">{safeRender(caseData.clientId.email, 'No email')}</p>
                  </div>
                  {caseData.clientId.phone && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <p className="text-gray-900">{caseData.clientId.phone}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Lawyer Information */}
            {caseData.lawyerId && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Lawyer Information</h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="text-gray-900">{caseData.lawyerId.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="text-gray-900">{caseData.lawyerId.email}</p>
                  </div>
                  {caseData.lawyerId.phone && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <p className="text-gray-900">{caseData.lawyerId.phone}</p>
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <Link
                    to={`/chat/${id}`}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
                  >
                    <FaComments className="mr-2" />
                    Message Lawyer
                  </Link>
                </div>
              </div>
            )}

            {/* Case Statistics */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Case Statistics</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Hearings</span>
                  <span className="font-medium">{caseData.hearings ? caseData.hearings.length : 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Documents</span>
                  <span className="font-medium">{caseData.documents ? caseData.documents.length : 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Messages</span>
                  <span className="font-medium">{caseData.messageCount || 0}</span>
                </div>
              </div>
            </div>
                     </div>
         </div>

         {/* Add Note Modal */}
         {showAddNoteModal && selectedHearing && (
           <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
             <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
               <div className="p-6 border-b border-gray-200">
                 <div className="flex justify-between items-center">
                   <h2 className="text-xl font-semibold text-gray-900">Add Note to Hearing</h2>
                   <button
                     onClick={closeAddNoteModal}
                     className="text-gray-400 hover:text-gray-600"
                   >
                     <FaTimes className="h-6 w-6" />
                   </button>
                 </div>
                 <p className="text-sm text-gray-600 mt-1">
                   Hearing on {formatDate(selectedHearing.date)} - {selectedHearing.type}
                 </p>
               </div>

               <form onSubmit={handleAddNote} className="p-6">
                 <div className="mb-4">
                   <label htmlFor="noteText" className="block text-sm font-medium text-gray-700 mb-2">
                     Note *
                   </label>
                   <textarea
                     id="noteText"
                     value={noteText}
                     onChange={(e) => setNoteText(e.target.value)}
                     rows={4}
                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="Enter your note about this hearing..."
                     required
                   />
                 </div>

                 <div className="flex justify-end space-x-4">
                   <button
                     type="button"
                     onClick={closeAddNoteModal}
                     className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                   >
                     Cancel
                   </button>
                   <button
                     type="submit"
                     disabled={addingNote}
                     className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                   >
                     {addingNote ? (
                       <>
                         <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                         Adding...
                       </>
                     ) : (
                       'Add Note'
                     )}
                   </button>
                 </div>
               </form>
             </div>
           </div>
         )}
       </div>
     </div>
   )
 }

export default CaseDetailsPage




