
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'

import useAuthStore from '../store/authStore'

function getUserRole(user) {
  if (!user) return ''

  if (user.is_staff || user.is_superuser) {
    return 'ADMIN'
  }

  return (
    user.user_type ||
    user.role ||
    ''
  ).toUpperCase()
}

function getDashboardPath(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard'

    case 'EMPLOYER':
      return '/employer/dashboard'

    case 'JOB_SEEKER':
    case 'BOTH':
    default:
      return '/job-seeker/dashboard'
  }
}

function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation()

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const user = useAuthStore((state) => state.user)

  const isLoading = useAuthStore(
    (state) => state.isLoading,
  )

  // Wait until the saved session has been restored.
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-700"
          />

          <p className="text-sm font-medium text-slate-500">
            Restoring your session...
          </p>
        </div>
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

  const effectiveRole = getUserRole(user)

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(effectiveRole)
  ) {
    return (
      <Navigate
        to={getDashboardPath(effectiveRole)}
        replace
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute