
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ArrowRight,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Fingerprint,
  Info,
} from 'lucide-react'

import authService from '../../services/authService'
import useAuthStore from '../../store/authStore'

const REMEMBERED_EMAIL_KEY = 'hirehub-remembered-email'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const setAuth = useAuthStore((state) => state.setAuth)
  const setUser = useAuthStore((state) => state.setUser)

  const [formData, setFormData] = useState({
    email: localStorage.getItem(REMEMBERED_EMAIL_KEY) || '',
    password: '',
  })

  const [rememberEmail, setRememberEmail] = useState(
    Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY)),
  )

  const [showPassword, setShowPassword] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [error, setError] = useState('')

  const isSubmitting = isLoading || isGoogleLoading

  const getErrorMessage = (err) => {
    const responseData = err.response?.data

    if (responseData && typeof responseData === 'object') {
      const messages = Object.entries(responseData)
        .map(([field, value]) => {
          const message = Array.isArray(value)
            ? value.join(' ')
            : typeof value === 'string'
              ? value
              : ''

          return message
            ? field === 'non_field_errors' || field === 'detail'
              ? message
              : `${field.replaceAll('_', ' ')}: ${message}`
            : ''
        })
        .filter(Boolean)

      if (messages.length) return messages.join(' ')
    }

    return err.message || 'Unable to sign in. Please check your credentials.'
  }

  const getDashboardPath = (user) => {
    if (user?.is_staff || user?.is_superuser) {
      return '/admin/dashboard'
    }

    const role = (user?.role ?? user?.user_type ?? '').toUpperCase()

    if (role === 'EMPLOYER') return '/employer/dashboard'

    return '/job-seeker/dashboard'
  }

  const saveAuthentication = async (response) => {
    const payload = response.data ?? response

    const access =
      payload.access ??
      payload.access_token ??
      payload.tokens?.access

    const refresh =
      payload.refresh ??
      payload.refresh_token ??
      payload.tokens?.refresh

    let user = payload.user ?? payload.data?.user ?? null

    if (!access) {
      throw new Error('The server did not return an access token.')
    }

    setAuth({ user, access, refresh })

    if (!user) {
      const userResponse = await authService.getCurrentUser()
      const userPayload = userResponse.data ?? userResponse

      user =
        userPayload.user ??
        userPayload.data?.user ??
        userPayload

      setUser(user)
    }

    const requestedPath = location.state?.from?.pathname

    const isAdmin = user?.is_staff || user?.is_superuser
    const destination = isAdmin
      ? '/admin/dashboard'
      : requestedPath || getDashboardPath(user)

    navigate(destination, {
      replace: true,
    })
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (error) setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) return

    setError('')
    setIsLoading(true)

    try {
      const email = formData.email.trim()

      if (rememberEmail) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, email)
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY)
      }

      const response = await authService.login({
        email,
        password: formData.password,
      })

      await saveAuthentication(response)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    if (isSubmitting) return

    if (!credentialResponse.credential) {
      setError('Google did not return a valid login credential.')
      return
    }

    setError('')
    setIsGoogleLoading(true)

    try {
      const response = await authService.googleLogin(
        credentialResponse.credential,
      )

      const payload = response.data ?? response

      if (payload.requires_onboarding) {
        if (!payload.onboarding_token) {
          throw new Error(
            'The server did not return a Google onboarding token.',
          )
        }

        navigate('/google-onboarding', {
          state: {
            onboardingToken: payload.onboarding_token,
            email: payload.email,
            firstName: payload.first_name,
            lastName: payload.last_name,
          },
        })

        return
      }

      await saveAuthentication(payload)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="w-full">

      {/* Introduction */}
      <div className="mb-5">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700">
          <LogIn size={15} className="shrink-0" />
          Welcome back
        </p>

        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Sign in to HireHub
        </h1>

        <p className="mt-1.5 text-sm leading-5 text-slate-500">
          Continue building your professional journey.
        </p>
      </div>

      {/* Login form */}
      <form onSubmit={handleSubmit} className="space-y-3">

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-bold text-slate-700"
          >
            Email address
          </label>

          <div className="flex h-10 items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <Mail size={18} className="shrink-0 text-slate-400" />

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              placeholder="you@example.com"
              required
              disabled={isSubmitting}
              className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label
              htmlFor="password"
              className="block text-sm font-bold text-slate-700"
            >
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-blue-700 transition hover:text-blue-800"
            >
              Forgot password?
            </Link>
          </div>

          <div className="flex h-10 items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <Lock size={18} className="shrink-0 text-slate-400" />

            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              onKeyUp={(event) => {
                setCapsLockOn(event.getModifierState('CapsLock'))
              }}
              onKeyDown={(event) => {
                setCapsLockOn(event.getModifierState('CapsLock'))
              }}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              disabled={isSubmitting}
              className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              disabled={isSubmitting}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="shrink-0 text-slate-400 transition hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {capsLockOn && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-600">
              <Info size={14} />
              Caps Lock is on.
            </p>
          )}
        </div>

        {/* Remember email */}
        <div className="flex items-center justify-between gap-3 py-1">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={rememberEmail}
              onChange={(event) => setRememberEmail(event.target.checked)}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-slate-300 accent-blue-700"
            />

            Remember my email
          </label>

          <span className="text-[11px] text-slate-400">
            This device only
          </span>
        </div>

        {/* Security message */}
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5">
          <ShieldCheck size={17} className="shrink-0 text-emerald-600" />

          <span className="text-xs text-slate-500">
            Your account is protected with secure authentication.
          </span>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 py-3 text-base font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      {/* Google login */}
      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />

        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Or continue with
        </span>

        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div
        className={`flex justify-center ${
          isSubmitting ? 'pointer-events-none opacity-50' : ''
        }`}
      >
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => {
            setError('Google sign-in was unsuccessful. Please try again.')
          }}
          theme="outline"
          size="large"
          text="continue_with"
          shape="rectangular"
          width="100%"
        />
      </div>

      {isGoogleLoading && (
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 size={15} className="animate-spin" />
          Continuing with Google...
        </p>
      )}

      {/* Registration link */}
      <p className="mt-4 text-center text-sm text-slate-500">
        New to HireHub?{' '}
        <Link
          to="/register"
          className="font-bold text-blue-700 transition hover:text-blue-800"
        >
          Create your free account
        </Link>
      </p>

      {/* Trust indicators */}
      <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={13} />
          Secure access
        </span>

        <span className="text-slate-300">•</span>

        <span className="flex items-center gap-1.5">
          <Fingerprint size={13} />
          Protected account
        </span>
      </div>
    </div>
  )
}

export default LoginPage