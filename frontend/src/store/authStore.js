
import { create } from 'zustand'

const getStoredUser = () => {
  try {
    const user = localStorage.getItem('hirehub_user')
    return user ? JSON.parse(user) : null
  } catch {
    return null
  }
}

const getStoredToken = () => localStorage.getItem('access_token')

const useAuthStore = create((set) => ({
  user: getStoredUser(),
  accessToken: getStoredToken(),
  refreshToken: localStorage.getItem('refresh_token'),

  isAuthenticated: Boolean(getStoredToken()),

  // Wait for session restoration when a stored token exists.
  isLoading: Boolean(getStoredToken()),

  setAuth: ({ user, access, refresh }) => {
    if (access) localStorage.setItem('access_token', access)
    if (refresh) localStorage.setItem('refresh_token', refresh)

    if (user) {
      localStorage.setItem('hirehub_user', JSON.stringify(user))
    }

    set({
      user,
      accessToken: access,
      refreshToken: refresh,
      isAuthenticated: Boolean(access),
      isLoading: false,
    })
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem('hirehub_user', JSON.stringify(user))
    }

    set({ user })
  },

  setLoading: (isLoading) => set({ isLoading }),

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('hirehub_user')

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    })
  },
}))

export default useAuthStore