
import axios from 'axios'

const baseURL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
).replace(/\/+$/, '')

const api = axios.create({
  baseURL,
})

// Prevent multiple requests from refreshing the token simultaneously.
let refreshPromise = null
let isRedirecting = false

// Attach the current access token to every request.
api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('access_token')

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    // Let Axios automatically set the multipart boundary.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }

    return config
  },
  (error) => Promise.reject(error),
)

// Endpoints excluded from automatic token refreshing.
const shouldSkipRefresh = (url = '') => {
  const excludedEndpoints = [
    '/auth/login/',
    '/auth/register/',
    '/auth/google/',
    '/auth/google/onboarding/',
    '/auth/token/refresh/',
    '/auth/password-reset/',
    '/auth/password-reset/confirm/',
  ]

  return excludedEndpoints.some((endpoint) => url.includes(endpoint))
}

// Get the authorization header from an Axios request.
const getAuthorizationHeader = (config) => {
  if (!config?.headers) return ''

  return (
    config.headers.Authorization ||
    config.headers.authorization ||
    config.headers.get?.('Authorization') ||
    ''
  )
}

// Clear authentication only when the refresh token is actually invalid.
const clearAuthentication = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('hirehub_user')

  if (!isRedirecting) {
    isRedirecting = true
    window.location.assign('/login')
  }
}

// Refresh the access token.
// All simultaneous requests share this same promise.
const refreshAccessToken = () => {
  if (refreshPromise) {
    return refreshPromise
  }

  const refreshToken = localStorage.getItem('refresh_token')

  if (!refreshToken) {
    return Promise.reject(new Error('No refresh token available.'))
  }

  refreshPromise = axios
    .post(`${baseURL}/auth/token/refresh/`, {
      refresh: refreshToken,
    })
    .then((response) => {
      const newAccessToken = response.data.access
      const newRefreshToken = response.data.refresh

      if (!newAccessToken) {
        throw new Error('Token refresh did not return an access token.')
      }

      localStorage.setItem('access_token', newAccessToken)

      if (newRefreshToken) {
        localStorage.setItem('refresh_token', newRefreshToken)
      }

      api.defaults.headers.common.Authorization =
        `Bearer ${newAccessToken}`

      return newAccessToken
    })
    .catch((error) => {
      const status = error.response?.status

      // Invalid or expired refresh token: authentication must end.
      if (status === 400 || status === 401) {
        clearAuthentication()
      }

      // Do not destroy the user's session for temporary errors
      // such as 429 (rate limit), 500, or network failures.
      throw error
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

// Handle expired access tokens.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      shouldSkipRefresh(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    const refreshToken = localStorage.getItem('refresh_token')

    if (!refreshToken) {
      clearAuthentication()
      return Promise.reject(error)
    }

    // If another request already refreshed the token,
    // retry using the new token instead of refreshing again.
    const currentAccessToken = localStorage.getItem('access_token')
    const requestAuthorization = getAuthorizationHeader(originalRequest)

    if (
      currentAccessToken &&
      requestAuthorization &&
      requestAuthorization !== `Bearer ${currentAccessToken}`
    ) {
      originalRequest._retry = true
      originalRequest.headers.Authorization =
        `Bearer ${currentAccessToken}`

      return api(originalRequest)
    }

    originalRequest._retry = true

    try {
      const newAccessToken = await refreshAccessToken()

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      return Promise.reject(refreshError)
    }
  },
)

export default api