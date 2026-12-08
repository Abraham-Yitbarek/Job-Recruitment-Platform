
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import {
  User,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  BriefcaseBusiness,
  Building2,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

import authService from '../../services/authService'
import useAuthStore from '../../store/authStore'

function RegisterPage() {
  const navigate = useNavigate()

  const setAuth = useAuthStore((state) => state.setAuth)
  const setUser = useAuthStore((state) => state.setUser)

  const [userType, setUserType] = useState('JOB_SEEKER')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirm: '',
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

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

    return err.message || 'Unable to create your account. Please try again.'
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

    navigate(getDashboardPath(user), { replace: true })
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

    if (formData.password !== formData.password_confirm) {
      setError('Your passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      await authService.register({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        user_type: userType,
        password: formData.password,
        password_confirm: formData.password_confirm,
      })

      setSuccess(true)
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

  if (success) {
    return (
      <div className="w-full">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 size={30} className="text-emerald-600" />
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600">
            Registration complete
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Account created!
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We've sent a verification link to{' '}
            <span className="font-semibold text-slate-700">
              {formData.email}
            </span>
            . Please check your inbox and verify your email before signing in.
          </p>
        </div>

        <Link
          to="/login"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 py-3 text-base font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-blue-800"
        >
          Continue to Sign In
          <ArrowRight size={18} />
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full">

      {/* Introduction */}
      <div className="mb-5">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700">
          <UserPlus size={15} className="shrink-0" />
          Join HireHub
        </p>

        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Create your account
        </h1>

        <p className="mt-1.5 text-sm leading-5 text-slate-500">
          Find opportunities or connect with the right talent.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">

        {/* Account type */}
        <div>
          <label className="mb-1.5 block text-sm font-bold text-slate-700">
            I want to join as
          </label>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { value: 'JOB_SEEKER', label: 'Job Seeker', Icon: User },
              { value: 'EMPLOYER', label: 'Employer', Icon: Building2 },
              { value: 'BOTH', label: 'Both', Icon: BriefcaseBusiness },
            ].map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setUserType(value)}
                disabled={isSubmitting}
                aria-pressed={userType === value}
                className={`flex h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border transition ${
                  userType === value
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                }`}
              >
                <Icon size={20} />
                <span className="text-xs font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* First and last name */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="first_name"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              First name
            </label>

            <input
              id="first_name"
              name="first_name"
              type="text"
              value={formData.first_name}
              onChange={handleChange}
              autoComplete="given-name"
              placeholder="First name"
              required
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="last_name"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Last name
            </label>

            <input
              id="last_name"
              name="last_name"
              type="text"
              value={formData.last_name}
              onChange={handleChange}
              autoComplete="family-name"
              placeholder="Last name"
              required
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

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

        {/* Password fields */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Password
            </label>

            <div className="flex h-10 items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Lock size={18} className="shrink-0 text-slate-400" />

              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                placeholder="Create a password"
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

            <p className="mt-1.5 text-[11px] text-slate-400">
              Use letters, numbers, and symbols.
            </p>
          </div>

          {/* Confirm password */}
          <div>
            <label
              htmlFor="password_confirm"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Confirm password
            </label>

            <div className="flex h-10 items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Lock size={18} className="shrink-0 text-slate-400" />

              <input
                id="password_confirm"
                name="password_confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.password_confirm}
                onChange={handleChange}
                autoComplete="new-password"
                placeholder="Confirm password"
                required
                disabled={isSubmitting}
                className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                disabled={isSubmitting}
                aria-label={
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
                className="shrink-0 text-slate-400 transition hover:text-slate-700"
              >
                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security message */}
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5">
          <ShieldCheck size={17} className="shrink-0 text-emerald-600" />

          <span className="text-xs text-slate-500">
            Your information is protected with secure authentication.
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
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight size={18} />
            </>
          )}
        </button>

        {/* Terms */}
        <p className="text-center text-[11px] leading-5 text-slate-400">
          By creating an account, you agree to HireHub's Terms of Service
          and Privacy Policy.
        </p>
      </form>

      {/* Google registration */}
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
    </div>
  )
}

export default RegisterPage