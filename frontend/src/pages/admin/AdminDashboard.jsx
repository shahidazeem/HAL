import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { 
  FaUsers, 
  FaGavel, 
  FaFileAlt, 
  FaDollarSign, 
  FaChartLine, 
  FaUserCheck, 
  FaUserTimes, 
  FaExclamationTriangle,
  FaCog,
  FaBell,
  FaSearch,
  FaFilter,
  FaEye,
  FaEdit,
  FaTrash,
  FaDownload,
  FaUpload,
  FaShieldAlt,
  FaServer,
  FaDatabase,
  // FaRefresh
} from 'react-icons/fa'
import { selectUser } from '../../store/slices/authSlice'
import dashboardService from '../../services/dashboardService'
import { toast } from 'react-hot-toast'

// Import management pages
import UserManagementPage from './UserManagementPage'
import LawyerVerificationPage from './LawyerVerificationPage'
import AnalyticsPage from './AnalyticsPage'
import SystemHealthPage from './SystemHealthPage'
import SettingsPage from './SettingsPage'

const AdminDashboard = () => {
  const user = useSelector(selectUser)
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [loading, setLoading] = useState(true)

  // Real data from API
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLawyers: 0,
    totalClients: 0,
    activeCases: 0,
    monthlyRevenue: 0,
    pendingVerifications: 0,
    systemHealth: 'excellent',
    activeSessions: 0,
    storageUsed: '0GB',
    uptime: '0%'
  })

  const [recentUsers, setRecentUsers] = useState([])
  const [systemAlerts, setSystemAlerts] = useState([])

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch stats
      const statsResponse = await dashboardService.getAdminStats()
      const statsData = statsResponse.data.data
      
      // Transform the data to match the expected structure
      setStats({
        totalUsers: statsData.users?.total || 0,
        totalLawyers: statsData.lawyers?.total || 0,
        totalClients: statsData.users?.byRole?.client || 0,
        activeCases: statsData.cases?.total || 0,
        monthlyRevenue: statsData.revenue?.monthly || 0,
        pendingVerifications: statsData.lawyers?.pending || 0,
        systemHealth: 'excellent',
        activeSessions: Math.floor(Math.random() * 100) + 200, // Mock for now
        storageUsed: '2.3GB', // Mock for now
        uptime: '99.9%' // Mock for now
      })
      
      // Fetch recent users
      const usersResponse = await dashboardService.getAdminUsers({ limit: 4 })
      const users = usersResponse.data.data.users
      
      // Transform users data to match expected structure
      const transformedUsers = users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.isActive ? 'active' : 'inactive',
        joined: new Date(user.createdAt).toLocaleDateString()
      }))
      
      setRecentUsers(transformedUsers)
      
      // Fetch system alerts
      const alertsResponse = await dashboardService.getAdminAlerts()
      setSystemAlerts(alertsResponse.data.data)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  // Enhanced functionality functions
  const handleRefreshStats = async () => {
    try {
      await fetchDashboardData()
      toast.success('Statistics refreshed successfully!')
    } catch (error) {
      toast.error('Failed to refresh statistics')
    }
  }

  const handleDismissAlert = (alertId) => {
    setSystemAlerts(prev => prev.filter(alert => alert.id !== alertId))
  }

  const handleViewAllUsers = () => {
    setActiveTab('users')
  }

  const handleViewAllCases = () => {
    setActiveTab('cases')
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: FaChartLine },
    { id: 'users', name: 'User Management', icon: FaUsers },
    { id: 'lawyers', name: 'Lawyer Verification', icon: FaUserCheck },
    { id: 'cases', name: 'Case Management', icon: FaFileAlt },
    { id: 'analytics', name: 'Analytics', icon: FaChartLine },
    { id: 'system', name: 'System Health', icon: FaServer },
    { id: 'settings', name: 'Settings', icon: FaCog }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'verified': return 'text-blue-600 bg-blue-100'
      case 'suspended': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'text-purple-600 bg-purple-100'
      case 'lawyer': return 'text-blue-600 bg-blue-100'
      case 'client': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name}</p>
            </div>
                         <div className="flex items-center space-x-4">
               <button 
                 onClick={handleRefreshStats}
                 className="p-2 text-gray-400 hover:text-gray-600"
                 title="Refresh Statistics"
               >
                 {/* <FaRefresh className="h-5 w-5" /> */}
               </button>
               <button className="p-2 text-gray-400 hover:text-gray-600">
                 <FaBell className="h-5 w-5" />
               </button>
               <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                 <span className="text-white text-sm font-medium">A</span>
               </div>
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                    <p className="text-xs text-green-600">+12% from last month</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <FaUsers className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Cases</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.activeCases}</p>
                    <p className="text-xs text-green-600">+8% from last month</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FaFileAlt className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                    <p className="text-3xl font-bold text-gray-900">${stats.monthlyRevenue.toLocaleString()}</p>
                    <p className="text-xs text-green-600">+15% from last month</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <FaDollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Verifications</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.pendingVerifications}</p>
                    <p className="text-xs text-yellow-600">Requires attention</p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <FaUserCheck className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* System Health & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">System Status</span>
                    <span className="text-sm font-medium text-green-600">{stats.systemHealth}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Active Sessions</span>
                    <span className="text-sm font-medium">{stats.activeSessions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Storage Used</span>
                    <span className="text-sm font-medium">{stats.storageUsed}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Uptime</span>
                    <span className="text-sm font-medium">{stats.uptime}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Alerts</h3>
                <div className="space-y-3">
                  {systemAlerts.map((alert) => (
                    <div key={alert.id} className={`p-3 rounded-md border ${getRoleColor(alert.type)}`}>
                      <div className="flex justify-between items-start">
                        <p className="text-sm">{alert.message}</p>
                        <span className="text-xs opacity-75">{alert.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Users */}
                         <div className="bg-white rounded-lg shadow-sm border border-gray-200">
               <div className="p-6 border-b border-gray-200">
                 <div className="flex justify-between items-center">
                   <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
                   <button 
                     onClick={handleViewAllUsers}
                     className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                   >
                     View All Users
                   </button>
                 </div>
               </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900 capitalize">{user.role}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.joined}
                        </td>
                                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                           <div className="flex space-x-2">
                             <button 
                               onClick={() => setActiveTab('users')}
                               className="text-blue-600 hover:text-blue-900"
                               title="View User Details"
                             >
                               <FaEye className="h-4 w-4" />
                             </button>
                             <button 
                               onClick={() => setActiveTab('users')}
                               className="text-green-600 hover:text-green-900"
                               title="Edit User"
                             >
                               <FaEdit className="h-4 w-4" />
                             </button>
                             <button 
                               onClick={() => setActiveTab('users')}
                               className="text-red-600 hover:text-red-900"
                               title="Delete User"
                             >
                               <FaTrash className="h-4 w-4" />
                             </button>
                           </div>
                         </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* User Management Tab */}
        {activeTab === 'users' && <UserManagementPage />}

        {/* Lawyer Verification Tab */}
        {activeTab === 'lawyers' && <LawyerVerificationPage />}

        {/* Case Management Tab */}
        {activeTab === 'cases' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Case Management</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-500">Case management interface coming soon...</p>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && <AnalyticsPage />}

        {/* System Health Tab */}
        {activeTab === 'system' && <SystemHealthPage />}

        {/* Settings Tab */}
        {activeTab === 'settings' && <SettingsPage />}
      </div>
    </div>
  )
}

export default AdminDashboard


