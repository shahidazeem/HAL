import api, { uploadWithProgress } from './api'

class CasesService {
  // Get cases for current user
  async getCases(params = {}) {
    const queryParams = new URLSearchParams()
    
    Object.keys(params).forEach(key => {
      const value = params[key]
      if (value !== null && value !== undefined && value !== '') {
        queryParams.append(key, value)
      }
    })

    return await api.get(`/cases?${queryParams.toString()}`)
  }

  // Get case by ID
  async getCaseById(caseId) {
    return await api.get(`/cases/${caseId}`)
  }

  // Create new case
  async createCase(caseData) {
    return await api.post('/cases', caseData)
  }

  // Update case
  async updateCase(caseId, updateData) {
    return await api.put(`/cases/${caseId}`, updateData)
  }

  // Delete case
  async deleteCase(caseId) {
    return await api.delete(`/cases/${caseId}`)
  }

  // Request lawyer for case
  async requestLawyer(caseId, lawyerId, message) {
    return await api.post(`/cases/${caseId}/request-lawyer`, {
      lawyerId,
      message
    })
  }

  // Accept case (lawyer)
  async acceptCase(caseId, acceptData) {
    return await api.post(`/cases/${caseId}/accept`, acceptData)
  }

  // Reject case (lawyer)
  async rejectCase(caseId, reason) {
    return await api.post(`/cases/${caseId}/reject`, { reason })
  }

  // Close case
  async closeCase(caseId, result, resultDescription) {
    return await api.post(`/cases/${caseId}/close`, {
      result,
      resultDescription
    })
  }

  // Add hearing to case
  async addHearing(caseId, hearingData) {
    return await api.post(`/cases/${caseId}/hearings`, hearingData)
  }

  // Update hearing
  async updateHearing(caseId, hearingId, hearingData) {
    return await api.put(`/cases/${caseId}/hearings/${hearingId}`, hearingData)
  }

  // Delete hearing
  async deleteHearing(caseId, hearingId) {
    return await api.delete(`/cases/${caseId}/hearings/${hearingId}`)
  }

  // Add note to hearing
  async addHearingNote(caseId, hearingId, noteData) {
    return await api.post(`/cases/${caseId}/hearings/${hearingId}/notes`, noteData)
  }

  // Upload case documents
  async uploadDocuments(caseId, files, type = 'evidence', description = '', onProgress) {
    const formData = {
      type,
      description
    }

    // Handle multiple files
    if (files instanceof FileList) {
      Array.from(files).forEach((file, index) => {
        formData[`evidence[${index}]`] = file
      })
    } else if (Array.isArray(files)) {
      files.forEach((file, index) => {
        formData[`evidence[${index}]`] = file
      })
    } else {
      formData.evidence = files
    }

    return uploadWithProgress(`/cases/${caseId}/documents`, formData, onProgress)
  }

  // Delete case document
  async deleteDocument(caseId, documentId) {
    return await api.delete(`/cases/${caseId}/documents/${documentId}`)
  }

  // Get client documents
  async getClientDocuments() {
    return await api.get('/cases/client/documents')
  }

  // Upload client documents
  async uploadClientDocuments(formData) {
    return await api.post('/cases/client/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  // Get case timeline/activity
  async getCaseTimeline(caseId) {
    return await api.get(`/cases/${caseId}/timeline`)
  }

  // Get case statistics
  async getCaseStats(caseId) {
    return await api.get(`/cases/${caseId}/stats`)
  }

  // Search cases
  async searchCases(searchData) {
    return await api.post('/cases/search', searchData)
  }

  // Get dashboard stats
  async getDashboardStats(userRole) {
    return await api.get(`/cases/dashboard/stats?role=${userRole}`)
  }

  // Get upcoming hearings
  async getUpcomingHearings(days = 30) {
    return await api.get(`/cases/hearings/upcoming?days=${days}`)
  }

  // Get case templates
  async getCaseTemplates() {
    return await api.get('/cases/templates')
  }

  // Duplicate case
  async duplicateCase(caseId) {
    return await api.post(`/cases/${caseId}/duplicate`)
  }

  // Archive case
  async archiveCase(caseId) {
    return await api.post(`/cases/${caseId}/archive`)
  }

  // Restore archived case
  async restoreCase(caseId) {
    return await api.post(`/cases/${caseId}/restore`)
  }

  // Transfer case to another lawyer
  async transferCase(caseId, newLawyerId, reason) {
    return await api.post(`/cases/${caseId}/transfer`, {
      newLawyerId,
      reason
    })
  }

  // Add case note
  async addNote(caseId, note) {
    return await api.post(`/cases/${caseId}/notes`, { note })
  }

  // Update case note
  async updateNote(caseId, noteId, note) {
    return await api.put(`/cases/${caseId}/notes/${noteId}`, { note })
  }

  // Delete case note
  async deleteNote(caseId, noteId) {
    return await api.delete(`/cases/${caseId}/notes/${noteId}`)
  }

  // Get case notes
  async getNotes(caseId) {
    return await api.get(`/cases/${caseId}/notes`)
  }

  // Set case reminder
  async setReminder(caseId, reminderData) {
    return await api.post(`/cases/${caseId}/reminders`, reminderData)
  }

  // Get case reminders
  async getReminders(caseId) {
    return await api.get(`/cases/${caseId}/reminders`)
  }

  // Update case priority
  async updatePriority(caseId, priority) {
    return await api.put(`/cases/${caseId}/priority`, { priority })
  }

  // Add case tag
  async addTag(caseId, tag) {
    return await api.post(`/cases/${caseId}/tags`, { tag })
  }

  // Remove case tag
  async removeTag(caseId, tag) {
    return await api.delete(`/cases/${caseId}/tags/${tag}`)
  }

  // Get case expenses
  async getExpenses(caseId) {
    return await api.get(`/cases/${caseId}/expenses`)
  }

  // Add case expense
  async addExpense(caseId, expenseData) {
    return await api.post(`/cases/${caseId}/expenses`, expenseData)
  }

  // Update case expense
  async updateExpense(caseId, expenseId, expenseData) {
    return await api.put(`/cases/${caseId}/expenses/${expenseId}`, expenseData)
  }

  // Delete case expense
  async deleteExpense(caseId, expenseId) {
    return await api.delete(`/cases/${caseId}/expenses/${expenseId}`)
  }

  // Generate case report
  async generateReport(caseId, reportType = 'full') {
    return await api.get(`/cases/${caseId}/report?type=${reportType}`, {
      responseType: 'blob'
    })
  }

  // Export case data
  async exportCase(caseId, format = 'pdf') {
    return await api.get(`/cases/${caseId}/export?format=${format}`, {
      responseType: 'blob'
    })
  }

  // Get case collaborators
  async getCollaborators(caseId) {
    return await api.get(`/cases/${caseId}/collaborators`)
  }

  // Add case collaborator
  async addCollaborator(caseId, collaboratorData) {
    return await api.post(`/cases/${caseId}/collaborators`, collaboratorData)
  }

  // Remove case collaborator
  async removeCollaborator(caseId, userId) {
    return await api.delete(`/cases/${caseId}/collaborators/${userId}`)
  }

  // Update collaborator permissions
  async updateCollaboratorPermissions(caseId, userId, permissions) {
    return await api.put(`/cases/${caseId}/collaborators/${userId}`, { permissions })
  }

  // Get case activity feed
  async getActivity(caseId, page = 1, limit = 20) {
    return await api.get(`/cases/${caseId}/activity?page=${page}&limit=${limit}`)
  }

  // Mark case as urgent
  async markAsUrgent(caseId, urgentData) {
    return await api.post(`/cases/${caseId}/urgent`, urgentData)
  }

  // Schedule case review
  async scheduleReview(caseId, reviewData) {
    return await api.post(`/cases/${caseId}/review`, reviewData)
  }

  // Get similar cases
  async getSimilarCases(caseId) {
    return await api.get(`/cases/${caseId}/similar`)
  }

  // Get case precedents
  async getPrecedents(caseId) {
    return await api.get(`/cases/${caseId}/precedents`)
  }

  // Add case precedent
  async addPrecedent(caseId, precedentData) {
    return await api.post(`/cases/${caseId}/precedents`, precedentData)
  }

  // Get case communication history
  async getCommunicationHistory(caseId) {
    return await api.get(`/cases/${caseId}/communications`)
  }

  // Send case update to client
  async sendUpdateToClient(caseId, updateData) {
    return await api.post(`/cases/${caseId}/send-update`, updateData)
  }

  // Request case documents from client
  async requestDocuments(caseId, requestData) {
    return await api.post(`/cases/${caseId}/request-documents`, requestData)
  }

  // Get case billing information
  async getBillingInfo(caseId) {
    return await api.get(`/cases/${caseId}/billing`)
  }

  // Update billing information
  async updateBilling(caseId, billingData) {
    return await api.put(`/cases/${caseId}/billing`, billingData)
  }

  // Generate invoice for case
  async generateInvoice(caseId, invoiceData) {
    return await api.post(`/cases/${caseId}/invoice`, invoiceData)
  }

  // Get case invoices
  async getInvoices(caseId) {
    return await api.get(`/cases/${caseId}/invoices`)
  }
}

const casesService = new CasesService()
export default casesService



