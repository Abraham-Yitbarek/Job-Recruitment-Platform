
import api from './api'

const applicationService = {
  // Get all applications submitted by the current job seeker.
  getMyApplications: async () => {
    const response = await api.get('/applications/my/')
    return response.data
  },

  // Submit an application for a job using a saved resume.
  applyForJob: async (data) => {
    const response = await api.post('/applications/my/', data)
    return response.data
  },

  // Get applications submitted to a company's jobs.
  getCompanyApplications: async (companyId) => {
    const response = await api.get(`/applications/company/${companyId}/`)
    return response.data
  },

  // Get a single application.
  getApplication: async (applicationId) => {
    const response = await api.get(`/applications/${applicationId}/`)
    return response.data
  },

  // Update an application's status.
  updateApplicationStatus: async (applicationId, status, notes = '') => {
    const response = await api.post(`/applications/${applicationId}/status/`, {
      status,
      notes,
    })
    return response.data
  },

  // Withdraw an application.
  withdrawApplication: async (applicationId) => {
    const response = await api.post(`/applications/${applicationId}/withdraw/`)
    return response.data
  },

  // Get an application's status history.
  getApplicationHistory: async (applicationId) => {
    const response = await api.get(`/applications/${applicationId}/history/`)
    return response.data
  },
}

export default applicationService