
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness,
  Building2,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import authService from '../../services/authService'
import useAuthStore from '../../store/authStore'

function getErrorMessage(error) {
  const responseData = error.response?.data

  if (typeof responseData?.detail === 'string') {
    return responseData.detail
  }

  if (typeof responseData?.message === 'string') {
    return responseData.message
  }

  if (typeof responseData?.error === 'string') {
    return responseData.error
  }

  if (responseData && typeof responseData === 'object') {
    const messages = Object.values(responseData)
      .flat()
      .filter((message) => typeof message === 'string')

    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return error.message ||
    'Unable to complete your registration. Please try again.'
}

function getDashboardPath(user, selectedUserType) {
  if (user?.is_staff || user?.is_superuser) {
    return '/admin/dashboard'
  }

  const role = (
    user?.user_type ||
    user?.role ||
    selectedUserType
  ).toUpperCase()

  return role === 'EMPLOYER'
    ? '/employer/dashboard'
    : '/job-seeker/dashboard'
}

function GoogleOnboardingPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const setAuth = useAuthStore((state) => state.setAuth)

  const onboardingToken = location.state?.onboardingToken
  const email = location.state?.email
  const firstName = location.state?.firstName

  const [userType, setUserType] = useState('JOB_SEEKER')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isLoading) return

    if (!onboardingToken) {
      setError(
        'Your Google registration session has expired. Please sign in with Google again.',
      )
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await authService.completeGoogleOnboarding(
        onboardingToken,
        userType,
      )

      const payload = response.data ?? response

      const user =
        payload.user ??
        payload.data?.user ??
        null

      const access =
        payload.access ??
        payload.access_token ??
        payload.tokens?.access

      const refresh =
        payload.refresh ??
        payload.refresh_token ??
        payload.tokens?.refresh

      if (!user || !access || !refresh) {
        throw new Error(
          'The server returned an incomplete authentication response. Please try again.',
        )
      }

      setAuth({
        user,
        access,
        refresh,
      })

      navigate(getDashboardPath(user, userType), {
        replace: true,
      })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  if (!onboardingToken) {
    return (
      <div className="mx-auto w-full max-w-lg text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={27} />
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          Registration session expired
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Your Google registration session is missing or expired.
          Please return to the login page and sign in with Google again.
        </p>

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800"
        >
          Back to Sign In
          <ArrowRight size={18} />
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <BriefcaseBusiness size={27} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome to HireHub
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          {firstName ? `Welcome, ${firstName}! ` : ''}
          Choose how you would like to use HireHub.
        </p>

        {email && (
          <p className="mt-2 text-sm font-medium text-slate-700">
            {email}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <button
          type="button"
          disabled={isLoading}
          aria-pressed={userType === 'JOB_SEEKER'}
          onClick={() => {
            setUserType('JOB_SEEKER')
            setError('')
          }}
          className={`w-full rounded-2xl border p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-70 ${
            userType === 'JOB_SEEKER'
              ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
              <BriefcaseBusiness size={23} />
            </div>

            <div className="flex-1">
              <h2 className="font-semibold text-slate-900">
                I'm looking for a job
              </h2>

              <p className="mt-1 text-sm leading-5 text-slate-500">
                Discover opportunities, create your profile, and apply for jobs.
              </p>
            </div>

            <div
              className={`mt-1 h-5 w-5 rounded-full border-2 ${
                userType === 'JOB_SEEKER'
                  ? 'border-blue-600 bg-blue-600 ring-2 ring-blue-100'
                  : 'border-slate-300'
              }`}
            />
          </div>
        </button>

        <button
          type="button"
          disabled={isLoading}
          aria-pressed={userType === 'EMPLOYER'}
          onClick={() => {
            setUserType('EMPLOYER')
            setError('')
          }}
          className={`w-full rounded-2xl border p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-70 ${
            userType === 'EMPLOYER'
              ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
              <Building2 size={23} />
            </div>

            <div className="flex-1">
              <h2 className="font-semibold text-slate-900">
                I'm hiring talent
              </h2>

              <p className="mt-1 text-sm leading-5 text-slate-500">
                Create your company profile, publish jobs, and find candidates.
              </p>
            </div>

            <div
              className={`mt-1 h-5 w-5 rounded-full border-2 ${
                userType === 'EMPLOYER'
                  ? 'border-blue-600 bg-blue-600 ring-2 ring-blue-100'
                  : 'border-slate-300'
              }`}
            />
          </div>
        </button>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <LoaderCircle size={19} className="animate-spin" />
              Creating your account...
            </>
          ) : (
            <>
              Continue
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default GoogleOnboardingPage