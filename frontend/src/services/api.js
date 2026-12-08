
import axios from 'axios'

const baseURL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL,
})

// Attach the current access token to every request.
api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('access_token')

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    // Let Axios automatically set the correct multipart boundary
    // when uploading FormData.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }

    return config
  },
  (error) => Promise.reject(error),
)

// Prevent multiple requests from refreshing the token simultaneously.
let refreshPromise = null

// Endpoints that should not trigger automatic token refreshing.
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
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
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
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccessToken = await refreshPromise

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('hirehub_user')

      window.location.assign('/login')

      return Promise.reject(refreshError)
    }
  },
)

export default api