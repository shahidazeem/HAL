import React, { useState, useEffect } from 'react'
import { 
  FaServer, 
  FaDatabase, 
  FaNetworkWired, 
  FaShieldAlt, 
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaDownload,
  // FaRefresh,
  FaCog,
  FaChartLine,
  FaMemory,
  FaHdd,
  // FaCpu,
  // FaWifi
} from 'react-icons/fa'

const SystemHealthPage = () => {
  const [systemStatus, setSystemStatus] = useState('healthy')
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Mock system data
  const [systemData, setSystemData] = useState({
    server: {
      status: 'online',
      uptime: '99.9%',
      responseTime: '120ms',
      load: 65,
      memory: 78,
      cpu: 45,
      disk: 55
    },
    database: {
      status: 'online',
      connections: 45,
      queries: 1250,
      responseTime: '15ms',
      size: '2.5GB'
    },
    network: {
      status: 'stable',
      bandwidth: 85,
      latency: 25,
      packets: 12500
    },
    security: {
      status: 'secure',
      threats: 0,
      lastScan: '2 hours ago',
      firewall: 'active'
    }
  })

  const refreshData = () => {
    setIsRefreshing(true)
    setTimeout(() => {
      setLastUpdate(new Date())
      // Simulate real-time data updates
      setSystemData(prev => ({
        ...prev,
        server: {
          ...prev.server,
          cpu: Math.floor(Math.random() * 30) + 40, // Random CPU usage between 40-70%
          memory: Math.floor(Math.random() * 20) + 70, // Random memory usage between 70-90%
          disk: Math.floor(Math.random() * 15) + 50, // Random disk usage between 50-65%
          responseTime: `${Math.floor(Math.random() * 50) + 100}ms` // Random response time
        },
        database: {
          ...prev.database,
          connections: Math.floor(Math.random() * 20) + 40, // Random connections
          queries: Math.floor(Math.random() * 500) + 1000 // Random queries
        },
        network: {
          ...prev.network,
          bandwidth: Math.floor(Math.random() * 30) + 70, // Random bandwidth usage
          latency: Math.floor(Math.random() * 20) + 15 // Random latency
        }
      }))
      setIsRefreshing(false)
    }, 1000)
  }

  const handleExportLogs = () => {
    const logData = [
      { timestamp: '2024-01-20 15:30:00', level: 'INFO', message: 'System backup completed successfully' },
      { timestamp: '2024-01-20 15:25:00', level: 'INFO', message: 'Database connection pool optimized' },
      { timestamp: '2024-01-20 15:20:00', level: 'WARNING', message: 'High memory usage detected - 85%' },
      { timestamp: '2024-01-20 15:15:00', level: 'INFO', message: 'Security scan completed - No threats found' },
      { timestamp: '2024-01-20 15:10:00', level: 'INFO', message: 'User authentication successful' }
    ]
    
    const csvContent = [
      ['Timestamp', 'Level', 'Message'],
      ...logData.map(log => [log.timestamp, log.level, log.message])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'system-logs.csv'
    a.click()
    window.URL.revokeObjectURL(url)
    
    alert('System logs exported successfully!')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
      case 'healthy':
      case 'secure':
      case 'stable':
        return 'text-green-600 bg-green-100'
      case 'warning':
      case 'degraded':
        return 'text-yellow-600 bg-yellow-100'
      case 'offline':
      case 'error':
      case 'critical':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'online':
      case 'healthy':
      case 'secure':
      case 'stable':
        return <FaCheckCircle className="h-5 w-5 text-green-500" />
      case 'warning':
      case 'degraded':
        return <FaExclamationTriangle className="h-5 w-5 text-yellow-500" />
      case 'offline':
      case 'error':
      case 'critical':
        return <FaTimesCircle className="h-5 w-5 text-red-500" />
      default:
        return <FaClock className="h-5 w-5 text-gray-500" />
    }
  }

  const getUsageColor = (usage) => {
    if (usage < 50) return 'text-green-600'
    if (usage < 80) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">System Health & Monitoring</h2>
          <p className="text-gray-600">Real-time system performance and status monitoring</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={refreshData}
            disabled={isRefreshing}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50"
          >
            {/* <FaRefresh className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} /> */}
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
                           <button 
                   onClick={handleExportLogs}
                   className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center space-x-2"
                 >
                   <FaDownload className="h-4 w-4" />
                   <span>Export Logs</span>
                 </button>
        </div>
      </div>

      {/* Overall Status */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-lg ${systemStatus === 'healthy' ? 'bg-green-100' : 'bg-red-100'}`}>
              {systemStatus === 'healthy' ? (
                <FaCheckCircle className="h-6 w-6 text-green-600" />
              ) : (
                <FaExclamationTriangle className="h-6 w-6 text-red-600" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">System Status</h3>
              <p className="text-sm text-gray-600">
                Last updated: {lastUpdate.toLocaleTimeString()}
              </p>
            </div>
          </div>
          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(systemStatus)}`}>
            {systemStatus.toUpperCase()}
          </span>
        </div>
      </div>

      {/* System Components */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Server Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <FaServer className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-medium text-gray-900">Server</h3>
            </div>
            {getStatusIcon(systemData.server.status)}
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <span className={`text-sm font-medium ${getStatusColor(systemData.server.status)}`}>
                {systemData.server.status}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Uptime</span>
              <span className="text-sm font-medium text-green-600">{systemData.server.uptime}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Response Time</span>
              <span className="text-sm font-medium text-blue-600">{systemData.server.responseTime}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">CPU Usage</span>
                <span className={`text-sm font-medium ${getUsageColor(systemData.server.cpu)}`}>
                  {systemData.server.cpu}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getUsageColor(systemData.server.cpu).replace('text-', 'bg-')}`}
                  style={{ width: `${systemData.server.cpu}%` }}
                ></div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Memory Usage</span>
                <span className={`text-sm font-medium ${getUsageColor(systemData.server.memory)}`}>
                  {systemData.server.memory}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getUsageColor(systemData.server.memory).replace('text-', 'bg-')}`}
                  style={{ width: `${systemData.server.memory}%` }}
                ></div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Disk Usage</span>
                <span className={`text-sm font-medium ${getUsageColor(systemData.server.disk)}`}>
                  {systemData.server.disk}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getUsageColor(systemData.server.disk).replace('text-', 'bg-')}`}
                  style={{ width: `${systemData.server.disk}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Database Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <FaDatabase className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-medium text-gray-900">Database</h3>
            </div>
            {getStatusIcon(systemData.database.status)}
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <span className={`text-sm font-medium ${getStatusColor(systemData.database.status)}`}>
                {systemData.database.status}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Connections</span>
              <span className="text-sm font-medium text-blue-600">{systemData.database.connections}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Queries/sec</span>
              <span className="text-sm font-medium text-green-600">{systemData.database.queries}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Response Time</span>
              <span className="text-sm font-medium text-blue-600">{systemData.database.responseTime}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database Size</span>
              <span className="text-sm font-medium text-gray-900">{systemData.database.size}</span>
            </div>
          </div>
        </div>

        {/* Network Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <FaNetworkWired className="h-5 w-5 text-purple-600" />
              <h3 className="text-lg font-medium text-gray-900">Network</h3>
            </div>
            {getStatusIcon(systemData.network.status)}
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <span className={`text-sm font-medium ${getStatusColor(systemData.network.status)}`}>
                {systemData.network.status}
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Bandwidth Usage</span>
                <span className={`text-sm font-medium ${getUsageColor(systemData.network.bandwidth)}`}>
                  {systemData.network.bandwidth}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getUsageColor(systemData.network.bandwidth).replace('text-', 'bg-')}`}
                  style={{ width: `${systemData.network.bandwidth}%` }}
                ></div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Latency</span>
              <span className="text-sm font-medium text-green-600">{systemData.network.latency}ms</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Packets/sec</span>
              <span className="text-sm font-medium text-blue-600">{systemData.network.packets.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Security Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <FaShieldAlt className="h-5 w-5 text-red-600" />
              <h3 className="text-lg font-medium text-gray-900">Security</h3>
            </div>
            {getStatusIcon(systemData.security.status)}
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <span className={`text-sm font-medium ${getStatusColor(systemData.security.status)}`}>
                {systemData.security.status}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Threats Detected</span>
              <span className="text-sm font-medium text-green-600">{systemData.security.threats}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Last Security Scan</span>
              <span className="text-sm font-medium text-blue-600">{systemData.security.lastScan}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Firewall</span>
              <span className="text-sm font-medium text-green-600">{systemData.security.firewall}</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Logs */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent System Logs</h3>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View All Logs
          </button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <FaCheckCircle className="h-4 w-4 text-green-500" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">System backup completed successfully</p>
              <p className="text-xs text-gray-500">2 minutes ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
            <FaServer className="h-4 w-4 text-blue-500" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">Database connection pool optimized</p>
              <p className="text-xs text-gray-500">15 minutes ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
            <FaExclamationTriangle className="h-4 w-4 text-yellow-500" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">High memory usage detected - 85%</p>
              <p className="text-xs text-gray-500">1 hour ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <FaShieldAlt className="h-4 w-4 text-green-500" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">Security scan completed - No threats found</p>
              <p className="text-xs text-gray-500">2 hours ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <FaChartLine className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-medium text-gray-900">Response Time</h3>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">120ms</p>
            <p className="text-sm text-gray-600">Average</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <FaMemory className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-medium text-gray-900">Memory Usage</h3>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">78%</p>
            <p className="text-sm text-gray-600">Current</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <FaHdd className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-medium text-gray-900">Storage</h3>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">55%</p>
            <p className="text-sm text-gray-600">Used</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SystemHealthPage
