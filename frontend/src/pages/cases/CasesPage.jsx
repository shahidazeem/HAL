import React from 'react'
import { Link } from 'react-router-dom'
import { FaPlus, FaFileAlt } from 'react-icons/fa'

const CasesPage = () => {
  // Mock data
  const cases = [
    {
      id: 1,
      title: 'Property Dispute Case',
      caseNumber: 'CASE-001',
      status: 'active',
      lawyer: 'John Smith',
      lastUpdated: '2024-01-10'
    },
    {
      id: 2,
      title: 'Contract Review',
      caseNumber: 'CASE-002',
      status: 'consultation',
      lawyer: 'Sarah Johnson',
      lastUpdated: '2024-01-08'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Cases</h1>
          <Link
            to="/cases/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <FaPlus className="mr-2" />
            New Case
          </Link>
        </div>

        {cases.length > 0 ? (
          <div className="grid gap-6">
            {cases.map((case_) => (
              <div key={case_.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{case_.title}</h3>
                    <p className="text-gray-600">Case #{case_.caseNumber}</p>
                    <p className="text-gray-600">Lawyer: {case_.lawyer}</p>
                    <p className="text-gray-600">Last Updated: {case_.lastUpdated}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    case_.status === 'active' ? 'bg-green-100 text-green-800' :
                    case_.status === 'consultation' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {case_.status}
                  </span>
                </div>
                <div className="mt-4">
                  <Link
                    to={`/cases/${case_.id}`}
                    className="text-blue-600 hover:text-blue-500"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FaFileAlt className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No cases yet</h3>
            <p className="text-gray-500 mb-6">Start by creating your first case</p>
            <Link
              to="/cases/new"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Create First Case
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default CasesPage




