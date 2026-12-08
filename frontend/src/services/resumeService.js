
import api from './api'

const resumeService = {
  // Get all resumes belonging to the authenticated user
  getResumes: async () => {
    const response = await api.get('/resumes/')
    return response.data
  },

  // Upload a new resume
  uploadResume: async (formData) => {
    const response = await api.post('/resumes/', formData)
    return response.data
  },

  // Get one resume
  getResume: async (id) => {
    const response = await api.get(`/resumes/${id}/`)
    return response.data
  },

  // Update resume details or replace its file
  updateResume: async (id, formData) => {
    const response = await api.patch(`/resumes/${id}/`, formData)
    return response.data
  },

  // Delete a resume
  deleteResume: async (id) => {
    await api.delete(`/resumes/${id}/`)
  },

  // Download a resume
  downloadResume: async (id) => {
    const response = await api.get(`/resumes/${id}/download/`, {
      responseType: 'blob',
    })

    return response.data
  },
}

export default resumeService