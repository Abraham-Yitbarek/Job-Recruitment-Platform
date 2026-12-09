
import api from './api'

const companyService = {
  getCompanies: async () => {
    const response = await api.get('/companies/')
    return response.data
  },

  getCompany: async (companyId) => {
    const response = await api.get(`/companies/${companyId}/`)
    return response.data
  },

  createCompany: async (data) => {
    const response = await api.post('/companies/', data)
    return response.data
  },

  updateCompany: async (companyId, data) => {
    const response = await api.patch(`/companies/${companyId}/`, data)
    return response.data
  },

  getDocuments: async (companyId) => {
    const response = await api.get(`/companies/${companyId}/documents/`)
    return response.data
  },

  uploadDocument: async (companyId, formData) => {
    const response = await api.post(
      `/companies/${companyId}/documents/`,
      formData
    )
    return response.data
  },

  getMembers: async (companyId) => {
    const response = await api.get(`/companies/${companyId}/members/`)
    return response.data
  },

  inviteMember: async (companyId, data) => {
    const response = await api.post(
      `/companies/${companyId}/invitations/`,
      data
    )
    return response.data
  },

  updateMember: async (companyId, membershipId, data) => {
    const response = await api.patch(
      `/companies/${companyId}/members/${membershipId}/`,
      data
    )
    return response.data
  },

  removeMember: async (companyId, membershipId) => {
    await api.delete(
      `/companies/${companyId}/members/${membershipId}/`
    )
  },

  getMyInvitations: async () => {
    const response = await api.get('/companies/invitations/')
    return response.data
  },

  respondToInvitation: async (invitationId, action) => {
    const response = await api.post(
      `/companies/invitations/${invitationId}/${action}/`
    )
    return response.data
  },

  // Administrator company management

  getAdminCompanies: async () => {
    const response = await api.get('/companies/admin/')
    return response.data
  },

  reviewCompanyDocument: async (documentId, data) => {
    const response = await api.post(
      `/companies/admin/documents/${documentId}/review/`,
      data
    )
    return response.data
  },

  updateCompanyVerification: async (companyId, data) => {
    const response = await api.post(
      `/companies/admin/${companyId}/verify/`,
      data
    )
    return response.data
  },

  getCompanyVerificationHistory: async (companyId) => {
    const response = await api.get(
      `/companies/admin/${companyId}/history/`
    )
    return response.data
  },
}

export default companyService