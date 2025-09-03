import api from './api'

class DashboardService {
  // Client Dashboard APIs
  async getClientStats() {
    return await api.get('/dashboard/client/stats')
  }

  async getClientCases() {
    return await api.get('/dashboard/client/cases')
  }

  async getClientMessages() {
    return await api.get('/dashboard/client/messages')
  }

  async getClientHearings() {
    return await api.get('/dashboard/client/hearings')
  }

  async getClientLawyers() {
    return await api.get('/dashboard/client/lawyers')
  }

  async getClientNotifications() {
    return await api.get('/dashboard/client/notifications')
  }

  async markNotificationRead(notificationId) {
    return await api.put(`/dashboard/client/notifications/${notificationId}/read`)
  }

  async deleteNotification(notificationId) {
    return await api.delete(`/dashboard/client/notifications/${notificationId}`)
  }

  // Lawyer Dashboard APIs
  async getLawyerStats() {
    return await api.get('/dashboard/lawyer/stats')
  }

  async getLawyerCases() {
    return await api.get('/dashboard/lawyer/cases')
  }

  async getLawyerClients() {
    return await api.get('/dashboard/lawyer/clients')
  }

  async getLawyerBilling() {
    return await api.get('/dashboard/lawyer/billing')
  }

  async getLawyerMessages() {
    return await api.get('/dashboard/lawyer/messages')
  }

  async getLawyerHearings() {
    return await api.get('/dashboard/lawyer/hearings')
  }

  // Admin Dashboard APIs
  async getAdminStats() {
    return await api.get('/admin/dashboard/stats')
  }

  async getAdminUsers(params = {}) {
    return await api.get('/admin/users', { params })
  }

  async getAdminCases() {
    return await api.get('/admin/cases')
  }

  async getAdminSystemHealth() {
    return await api.get('/admin/system-health')
  }

  async getAdminAnalytics() {
    return await api.get('/admin/analytics')
  }

  async getAdminAlerts() {
    return await api.get('/admin/alerts')
  }

  // User Management APIs
  async getAllUsers(params = {}) {
    return await api.get('/admin/users', { params })
  }

  async getUserById(userId) {
    return await api.get(`/admin/users/${userId}`)
  }

  async updateUser(userId, userData) {
    return await api.put(`/admin/users/${userId}`, userData)
  }

  async deleteUser(userId) {
    return await api.delete(`/admin/users/${userId}`)
  }

  async verifyLawyer(lawyerId, verificationData) {
    return await api.post(`/admin/lawyers/${lawyerId}/verify`, verificationData)
  }

  // Lawyer Management APIs
  async getAllLawyers(params = {}) {
    return await api.get('/admin/lawyers', { params })
  }

  async approveLawyer(lawyerId, notes = '') {
    return await api.put(`/admin/lawyers/${lawyerId}/approve`, { notes })
  }

  async rejectLawyer(lawyerId, reason) {
    return await api.put(`/admin/lawyers/${lawyerId}/reject`, { reason })
  }

  async getPendingLawyers(params = {}) {
    return await api.get('/admin/lawyers/pending', { params })
  }

  // Case Management APIs
  async getAllCases(params = {}) {
    return await api.get('/admin/cases', { params })
  }

  async getCaseById(caseId) {
    return await api.get(`/admin/cases/${caseId}`)
  }

  async updateCase(caseId, caseData) {
    return await api.put(`/admin/cases/${caseId}`, caseData)
  }

  async deleteCase(caseId) {
    return await api.delete(`/admin/cases/${caseId}`)
  }

  // Analytics APIs
  async getRevenueAnalytics(period = 'monthly') {
    return await api.get(`/admin/analytics/revenue?period=${period}`)
  }

  async getUserAnalytics(period = 'monthly') {
    return await api.get(`/admin/analytics/users?period=${period}`)
  }

  async getCaseAnalytics(period = 'monthly') {
    return await api.get(`/admin/analytics/cases?period=${period}`)
  }

  // System Health APIs
  async getSystemMetrics() {
    return await api.get('/admin/system/metrics')
  }

  async getSystemLogs(params = {}) {
    return await api.get('/admin/system/logs', { params })
  }

  async getDatabaseStats() {
    return await api.get('/admin/system/database')
  }

  async getServerStatus() {
    return await api.get('/admin/system/status')
  }
}

export default new DashboardService()
