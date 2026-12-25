
import api from './api'

const interviewService = {
  // Get interviews for the logged-in employer or job seeker.
  getInterviews: async () => {
    const response = await api.get('/interviews/')
    return response.data
  },

  // Get one interview.
  getInterview: async (interviewId) => {
    const response = await api.get(`/interviews/${interviewId}/`)
    return response.data
  },

  // Schedule an interview for an application.
  scheduleInterview: async (data) => {
    const response = await api.post('/interviews/', data)
    return response.data
  },

  // Update or reschedule an interview.
  updateInterview: async (interviewId, data) => {
    const response = await api.patch(
      `/interviews/${interviewId}/`,
      data,
    )

    return response.data
  },

  // Cancel an interview.
  cancelInterview: async (interviewId) => {
    const response = await api.post(
      `/interviews/${interviewId}/cancel/`,
    )

    return response.data
  },

  // Get interview participants.
  getParticipants: async (interviewId) => {
    const response = await api.get(
      `/interviews/${interviewId}/participants/`,
    )

    return response.data
  },

  // Add an interview participant.
  addParticipant: async (interviewId, data) => {
    const response = await api.post(
      `/interviews/${interviewId}/participants/`,
      data,
    )

    return response.data
  },
}

export default interviewService