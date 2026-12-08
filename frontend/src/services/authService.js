
import api from './api'

const authService = {
  // Register a new user
  register: async (userData) => {
    const response = await api.post('/auth/register/', userData)
    return response.data
  },

  // Log in with email and password
  login: async (credentials) => {
    const response = await api.post('/auth/login/', credentials)
    return response.data
  },

  // Log in or register using Google
  googleLogin: async (credential) => {
    const response = await api.post('/auth/google/', {
      credential,
    })
    return response.data
  },

  // Complete Google registration
  completeGoogleOnboarding: async (onboardingToken, userType) => {
    const response = await api.post('/auth/google/onboarding/', {
      onboarding_token: onboardingToken,
      user_type: userType,
    })
    return response.data
  },

  // Verify email address
  verifyEmail: async (token) => {
    const response = await api.post('/auth/verify-email/', {
      token,
    })
    return response.data
  },

  // Request another verification email
  resendVerification: async (email) => {
    const response = await api.post('/auth/resend-verification/', {
      email,
    })
    return response.data
  },

  // Request password reset instructions
  requestPasswordReset: async (email) => {
    const response = await api.post('/auth/password-reset/', {
      email,
    })
    return response.data
  },

  // Confirm password reset
  confirmPasswordReset: async (data) => {
    const response = await api.post(
      '/auth/password-reset/confirm/',
      data,
    )
    return response.data
  },

  // Refresh access token
  refreshToken: async (refresh) => {
    const response = await api.post('/auth/token/refresh/', {
      refresh,
    })
    return response.data
  },

  // Get currently authenticated user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me/')
    return response.data
  },
}

export default authService