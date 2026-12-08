
import api from './api'

const profileService = {
  // --------------------------------------------------
  // JOB SEEKER PROFILE
  // --------------------------------------------------

  getProfile: async () => {
    const response = await api.get('/profiles/me/')
    return response.data
  },

  updateProfile: async (profileData) => {
    const response = await api.patch('/profiles/me/', profileData)
    return response.data
  },

  uploadProfilePicture: async (image) => {
    const formData = new FormData()
    formData.append('profile_picture', image)

    const response = await api.patch('/profiles/me/', formData)

    return response.data
  },

  // --------------------------------------------------
  // EDUCATION
  // --------------------------------------------------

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

  // --------------------------------------------------
  // WORK EXPERIENCE
  // --------------------------------------------------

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

  // --------------------------------------------------
  // SKILL CATALOGUE
  // --------------------------------------------------

  getSkillCatalog: async () => {
    const response = await api.get('/profiles/skill-catalog/')
    return response.data
  },

  // USER SKILLS
  // --------------------------------------------------

  getSkills: async () => {
    const response = await api.get('/profiles/skills/')
    return response.data
  },

  addSkill: async (skillData) => {
    const response = await api.post('/profiles/skills/', skillData)
    return response.data
  },

  updateSkill: async (id, skillData) => {
    const response = await api.patch(
      `/profiles/skills/${id}/`,
      skillData,
    )
    return response.data
  },

  deleteSkill: async (id) => {
    const response = await api.delete(`/profiles/skills/${id}/`)
    return response.data
  },

  // --------------------------------------------------
  // LANGUAGE CATALOGUE
  // --------------------------------------------------

  getLanguageCatalog: async () => {
    const response = await api.get('/profiles/language-catalog/')
    return response.data
  },

  // USER LANGUAGES
  // --------------------------------------------------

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