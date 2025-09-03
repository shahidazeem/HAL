import React, { useState, useEffect } from 'react'
import { 
  FaChartLine, 
  FaChartBar, 
  FaChartPie, 
  FaDownload, 
  FaCalendarAlt,
  FaUsers,
  FaUserTie,
  FaFileAlt,
  FaDollarSign,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle
} from 'react-icons/fa'
import dashboardService from '../../services/dashboardService'
import { toast } from 'react-hot-toast'

const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('users')
  const [isExporting, setIsExporting] = useState(false)
  const [chartData, setChartData] = useState([])
  const [analyticsData, setAnalyticsData] = useState({
    users: { total: 0, growth: 0, chart: [] },
    lawyers: { total: 0, growth: 0, chart: [] },
    cases: { total: 0, growth: 0, chart: [] },
    revenue: { total: 0, growth: 0, chart: [] }
  })
  const [isLoading, setIsLoading] = useState(false)

  // Fetch real analytics data
  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true)
      const response = await dashboardService.getAdminAnalytics(timeRange)
      const data = response.data.data
      
      // Transform the data to match the expected format
      const transformedData = {
        users: {
          total: data.userGrowth?.length || 0,
          growth: 0, // Calculate growth from data
          chart: data.userGrowth?.map(item => item.count) || []
        },
        lawyers: {
          total: data.userGrowth?.filter(item => item.role === 'lawyer')?.length || 0,
          growth: 0,
          chart: data.userGrowth?.filter(item => item.role === 'lawyer')?.map(item => item.count) || []
        },
        cases: {
          total: data.caseStats?.reduce((sum, item) => sum + item.count, 0) || 0,
          growth: 0,
          chart: data.caseStats?.map(item => item.count) || []
        },
        revenue: {
          total: data.revenueData?.reduce((sum, item) => sum + item.revenue, 0) || 0,
          growth: 0,
          chart: data.revenueData?.map(item => item.revenue) || []
        }
      }
      
      setAnalyticsData(transformedData)
    } catch (error) {
      console.error('Error fetching analytics data:', error)
      toast.error('Failed to load analytics data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalyticsData()
  }, [timeRange])

  const getMetricData = () => {
    return analyticsData[selectedMetric]
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getGrowthColor = (growth) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600'
  }

  const getGrowthIcon = (growth) => {
    return growth >= 0 ? '↗' : '↘'
  }

  const handleExportReport = async () => {
    setIsExporting(true)
    try {
      // Simulate API call for generating report
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const reportData = {
        timeRange,
        selectedMetric,
        data: mockData,
        generatedAt: new Date().toISOString()
      }
      
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-report-${timeRange}-${selectedMetric}.json`
      a.click()
      window.URL.revokeObjectURL(url)
      
      alert('Analytics report exported successfully!')
    } catch (error) {
      alert('Error exporting report. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleTimeRangeChange = (newTimeRange) => {
    setTimeRange(newTimeRange)
    // Simulate data refresh based on time range
    console.log(`Refreshing data for time range: ${newTimeRange}`)
  }

  const handleMetricChange = (newMetric) => {
    setSelectedMetric(newMetric)
    // Simulate chart data update
    console.log(`Updating chart for metric: ${newMetric}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics & Reports</h2>
          <p className="text-gray-600">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex space-x-3">
                     <select
             value={timeRange}
             onChange={(e) => handleTimeRangeChange(e.target.value)}
             className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
           >
             <option value="7d">Last 7 days</option>
             <option value="30d">Last 30 days</option>
             <option value="90d">Last 90 days</option>
             <option value="1y">Last year</option>
           </select>
           <button 
             onClick={handleExportReport}
             disabled={isExporting}
             className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50"
           >
             <FaDownload className={`h-4 w-4 ${isExporting ? 'animate-spin' : ''}`} />
             <span>{isExporting ? 'Exporting...' : 'Export Report'}</span>
           </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{mockData.users.total.toLocaleString()}</p>
              <p className={`text-sm ${getGrowthColor(mockData.users.growth)}`}>
                {getGrowthIcon(mockData.users.growth)} {mockData.users.growth}% from last month
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FaUsers className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Lawyers</p>
              <p className="text-3xl font-bold text-gray-900">{mockData.lawyers.total}</p>
              <p className={`text-sm ${getGrowthColor(mockData.lawyers.growth)}`}>
                {getGrowthIcon(mockData.lawyers.growth)} {mockData.lawyers.growth}% from last month
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FaUserTie className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Cases</p>
              <p className="text-3xl font-bold text-gray-900">{mockData.cases.total}</p>
              <p className={`text-sm ${getGrowthColor(mockData.cases.growth)}`}>
                {getGrowthIcon(mockData.cases.growth)} {mockData.cases.growth}% from last month
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaFileAlt className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(mockData.revenue.total)}</p>
              <p className={`text-sm ${getGrowthColor(mockData.revenue.growth)}`}>
                {getGrowthIcon(mockData.revenue.growth)} {mockData.revenue.growth}% from last month
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <FaDollarSign className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Performance Overview</h3>
                               <div className="flex space-x-2">
                     <button
                       onClick={() => handleMetricChange('users')}
                       className={`px-3 py-1 rounded-md text-sm font-medium ${
                         selectedMetric === 'users' 
                           ? 'bg-blue-100 text-blue-700' 
                           : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                       }`}
                     >
                       Users
                     </button>
                     <button
                       onClick={() => handleMetricChange('lawyers')}
                       className={`px-3 py-1 rounded-md text-sm font-medium ${
                         selectedMetric === 'lawyers' 
                           ? 'bg-blue-100 text-blue-700' 
                           : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                       }`}
                     >
                       Lawyers
                     </button>
                     <button
                       onClick={() => handleMetricChange('cases')}
                       className={`px-3 py-1 rounded-md text-sm font-medium ${
                         selectedMetric === 'cases' 
                           ? 'bg-blue-100 text-blue-700' 
                           : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                       }`}
                     >
                       Cases
                     </button>
                     <button
                       onClick={() => handleMetricChange('revenue')}
                       className={`px-3 py-1 rounded-md text-sm font-medium ${
                         selectedMetric === 'revenue' 
                           ? 'bg-blue-100 text-blue-700' 
                           : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                       }`}
                     >
                       Revenue
                     </button>
                   </div>
          </div>
          
          {/* Simple Chart Visualization */}
          <div className="h-64 flex items-end justify-between space-x-2">
            {getMetricData().chart.map((value, index) => {
              const maxValue = Math.max(...getMetricData().chart)
              const height = (value / maxValue) * 100
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-blue-500 rounded-t"
                    style={{ height: `${height}%` }}
                  ></div>
                  <span className="text-xs text-gray-500 mt-2">{index + 1}</span>
                </div>
              )
            })}
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              {selectedMetric === 'users' && 'User Growth Over Time'}
              {selectedMetric === 'lawyers' && 'Lawyer Registration Growth'}
              {selectedMetric === 'cases' && 'Case Volume Trends'}
              {selectedMetric === 'revenue' && 'Revenue Growth'}
            </p>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Case Distribution</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Contract Law</span>
              </div>
              <span className="text-sm font-medium text-gray-900">35%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Property Law</span>
              </div>
              <span className="text-sm font-medium text-gray-900">28%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Employment Law</span>
              </div>
              <span className="text-sm font-medium text-gray-900">22%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Family Law</span>
              </div>
              <span className="text-sm font-medium text-gray-900">15%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Activity */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">User Activity</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FaUsers className="h-5 w-5 text-blue-500" />
                <span className="text-sm text-gray-700">New Registrations</span>
              </div>
              <span className="text-sm font-medium text-gray-900">45 today</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FaClock className="h-5 w-5 text-yellow-500" />
                <span className="text-sm text-gray-700">Active Sessions</span>
              </div>
              <span className="text-sm font-medium text-gray-900">234</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FaCheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-700">Verified Users</span>
              </div>
              <span className="text-sm font-medium text-gray-900">1,180</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FaExclamationTriangle className="h-5 w-5 text-red-500" />
                <span className="text-sm text-gray-700">Pending Verification</span>
              </div>
              <span className="text-sm font-medium text-gray-900">70</span>
            </div>
          </div>
        </div>

        {/* System Performance */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Performance</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Server Uptime</span>
              <span className="text-sm font-medium text-green-600">99.9%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Response Time</span>
              <span className="text-sm font-medium text-green-600">120ms</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Database Load</span>
              <span className="text-sm font-medium text-yellow-600">65%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Storage Used</span>
              <span className="text-sm font-medium text-blue-600">45%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">New lawyer registration: Sarah Johnson</p>
              <p className="text-xs text-gray-500">2 minutes ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">Case completed: Contract Dispute - ABC Corp</p>
              <p className="text-xs text-gray-500">15 minutes ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">Payment received: $2,500 for Case #2024-045</p>
              <p className="text-xs text-gray-500">1 hour ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">New case filed: Property Dispute - Smith Estate</p>
              <p className="text-xs text-gray-500">2 hours ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage
