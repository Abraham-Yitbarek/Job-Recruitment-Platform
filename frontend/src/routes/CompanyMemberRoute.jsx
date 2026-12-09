
import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import useAuthStore from '../store/authStore'
import companyService from '../services/companyService'

function getDashboardPath(user) {
  if (user?.is_staff || user?.is_superuser) {
    return '/admin/dashboard'
  }

  const userType = (user?.user_type || user?.role || '').toUpperCase()

  if (userType === 'EMPLOYER' || userType === 'BOTH') {
    return '/employer/dashboard'
  }

  return '/job-seeker/dashboard'
}

function CompanyMemberRoute() {
  const location = useLocation()

  const user = useAuthStore(state => state.user)
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  const isAuthLoading = useAuthStore(state => state.isLoading)

  const [isChecking, setIsChecking] = useState(true)
  const [hasAccess, setHasAccess] = useState(false)

  const userType = (user?.user_type || user?.role || '').toUpperCase()

  useEffect(() => {
    let isMounted = true

    const checkAccess = async () => {
      if (isAuthLoading) return

      if (!isAuthenticated || !user) {
        if (isMounted) {
          setHasAccess(false)
          setIsChecking(false)
        }
        return
      }

      if (
        user.is_staff ||
        user.is_superuser ||
        userType === 'EMPLOYER' ||
        userType === 'BOTH'
      ) {
        if (isMounted) {
          setHasAccess(true)
          setIsChecking(false)
        }
        return
      }

      try {
        const response = await companyService.getCompanies()

        const companies = Array.isArray(response)
          ? response
          : response?.results || []

        if (isMounted) {
          setHasAccess(companies.length > 0)
        }
      } catch {
        if (isMounted) {
          setHasAccess(false)
        }
      } finally {
        if (isMounted) {
          setIsChecking(false)
        }
      }
    }

    checkAccess()

    return () => {
      isMounted = false
    }
  }, [isAuthLoading, isAuthenticated, user, userType])

  if (isAuthLoading || isChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  if (!hasAccess) {
    return (
      <Navigate
        to={getDashboardPath(user)}
        replace
      />
    )
  }

  return <Outlet />
}

export default CompanyMemberRoute