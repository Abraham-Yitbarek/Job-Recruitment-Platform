
import { useEffect } from 'react'

import authService from '../../services/authService'
import useAuthStore from '../../store/authStore'

function AuthInitializer() {
  const setUser = useAuthStore((state) => state.setUser)
  const setLoading = useAuthStore((state) => state.setLoading)
  const logout = useAuthStore((state) => state.logout)

  useEffect(() => {
    let isMounted = true

    const initializeAuth = async () => {
      const accessToken = localStorage.getItem('access_token')

      if (!accessToken) {
        setLoading(false)
        return
      }

      try {
        const user = await authService.getCurrentUser()

        if (isMounted) {
          setUser(user)
        }
      } catch {
        if (isMounted) {
          logout()
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    return () => {
      isMounted = false
    }
  }, [setUser, setLoading, logout])

  return null
}

export default AuthInitializer