
import api from './api'

const jobService = {
  // Get published jobs
  getJobs: async (params = {}) => {
    const response = await api.get('/jobs/', { params })
    return response.data
  },

  // Get active job categories
  getCategories: async () => {
    const response = await api.get('/jobs/categories/')
    return response.data
  },

  // Get a single job
  getJob: async (id) => {
    const response = await api.get(`/jobs/${id}/`)
    return response.data
  },

  // Create a job
  createJob: async (data) => {
    const response = await api.post('/jobs/', data)
    return response.data
  },

  // Update a job
  updateJob: async (id, data) => {
    const response = await api.patch(`/jobs/${id}/`, data)
    return response.data
  },

  // Get the current user's saved jobs
  getSavedJobs: async () => {
    const response = await api.get('/jobs/saved/')
    return response.data
  },

  // Save a job
  saveJob: async (jobId) => {
    const response = await api.post('/jobs/saved/', {
      job: jobId,
    })
    return response.data
  },

  // Remove a saved job
  removeSavedJob: async (savedJobId) => {
    await api.delete(`/jobs/saved/${savedJobId}/`)
  },
}

export default jobService