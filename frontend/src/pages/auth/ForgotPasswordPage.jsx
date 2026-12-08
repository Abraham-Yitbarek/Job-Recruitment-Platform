
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'

import authService from '../../services/authService'

function getErrorMessage(error) {
  const responseData = error.response?.data

  if (typeof responseData?.detail === 'string') {
    return responseData.detail
  }

  if (typeof responseData?.message === 'string') {
    return responseData.message
  }

  if (typeof responseData?.email === 'string') {
    return responseData.email
  }

  if (Array.isArray(responseData?.email)) {
    return responseData.email[0]
  }

  if (responseData && typeof responseData === 'object') {
    const firstError = Object.values(responseData).flat()[0]

    if (typeof firstError === 'string') {
      return firstError
    }
  }

  return 'Unable to process your request. Please try again.'
}

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isLoading) return

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      await authService.requestPasswordReset(trimmedEmail)
      setEmail(trimmedEmail)
      setSubmitted(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <Link
        to="/login"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
      >
        <ArrowLeft size={17} />
        Back to login
      </Link>

      <div className="mb-8 mt-5">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
          <Mail size={27} className="text-blue-700" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Forgot your password?
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Don't worry. Enter the email address associated with
          your account and we'll send you instructions to reset
          your password.
        </p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Email address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Mail size={19} className="text-slate-400" />

              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (error) setError('')
                }}
                placeholder="you@example.com"
                required
                disabled={isLoading}
                className="w-full py-3.5 text-sm outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !email.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Sending instructions...
              </>
            ) : (
              <>
                Send Reset Instructions
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="rounded-xl border border-green-200 bg-green-50 p-5">
          <CheckCircle2
            size={30}
            className="text-green-600"
          />

          <h2 className="mt-3 font-semibold text-green-800">
            Check your email
          </h2>

          <p className="mt-2 text-sm leading-6 text-green-700">
            If an account exists for {email}, password reset
            instructions will be sent to that address.
          </p>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-slate-500">
        Remember your password?{' '}
        <Link
          to="/login"
          className="font-semibold text-blue-700 hover:text-blue-800"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default ForgotPasswordPage