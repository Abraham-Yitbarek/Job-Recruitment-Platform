
import api from './api'

const profileService = {
  // Get the logged-in user's profile.
  getProfile: async () => {
    const response = await api.get('/profiles/me/')
    return response.data
  },

  // Update the logged-in user's profile.
  updateProfile: async (profileData) => {
    const response = await api.patch('/profiles/me/', profileData)
    return response.data
  },

  // Upload or update the profile picture.
  uploadProfilePicture: async (image) => {
    const formData = new FormData()
    formData.append('profile_picture', image)

    const response = await api.patch('/profiles/me/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  },

  // Education
  getEducation: async () => {
    const response = await api.get('/profiles/education/')
    return response.data
  },

  addEducation: async (educationData) => {
    const response = await api.post('/profiles/education/', educationData)
    return response.data
  },

  updateEducation: async (id, educationData) => {
    const response = await api.patch(
      `/profiles/education/${id}/`,
      educationData,
    )
    return response.data
  },

  deleteEducation: async (id) => {
    const response = await api.delete(`/profiles/education/${id}/`)
    return response.data
  },

  // Work experience
  getExperience: async () => {
    const response = await api.get('/profiles/experience/')
    return response.data
  },

  addExperience: async (experienceData) => {
    const response = await api.post('/profiles/experience/', experienceData)
    return response.data
  },

  updateExperience: async (id, experienceData) => {
    const response = await api.patch(
      `/profiles/experience/${id}/`,
      experienceData,
    )
    return response.data
  },

  deleteExperience: async (id) => {
    const response = await api.delete(`/profiles/experience/${id}/`)
    return response.data
  },

  // Skills
  getSkills: async () => {
    const response = await api.get('/profiles/skills/')
    return response.data
  },

  addSkill: async (skillData) => {
    const response = await api.post('/profiles/skills/', skillData)
    return response.data
  },

  updateSkill: async (id, skillData) => {
    const response = await api.patch(`/profiles/skills/${id}/`, skillData)
    return response.data
  },

  deleteSkill: async (id) => {
    const response = await api.delete(`/profiles/skills/${id}/`)
    return response.data
  },

  // Languages
  getLanguages: async () => {
    const response = await api.get('/profiles/languages/')
    return response.data
  },

  addLanguage: async (languageData) => {
    const response = await api.post('/profiles/languages/', languageData)
    return response.data
  },

  updateLanguage: async (id, languageData) => {
    const response = await api.patch(
      `/profiles/languages/${id}/`,
      languageData,
    )
    return response.data
  },

  deleteLanguage: async (id) => {
    const response = await api.delete(`/profiles/languages/${id}/`)
    return response.data
  },
}

export default profileService