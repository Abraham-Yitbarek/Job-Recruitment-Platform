
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  MailCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from 'lucide-react'

import authService from '../../services/authService'

function getErrorMessage(error) {
  const responseData = error.response?.data

  if (typeof responseData === 'string') {
    return responseData
  }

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
    const firstError = Object.values(responseData)
      .flat(Infinity)
      .find((value) => typeof value === 'string' && value.trim())

    if (firstError) {
      return firstError
    }
  }

  return (
    'Your verification link may be invalid or expired. ' +
    'Please try again or request a new verification email.'
  )
}

function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim()

  const [status, setStatus] = useState('pending')
  const [error, setError] = useState('')

  const handleVerification = async () => {
    if (!token || status === 'loading' || status === 'success') {
      return
    }

    setStatus('loading')
    setError('')

    try {
      await authService.verifyEmail(token)
      setStatus('success')
    } catch (err) {
      setError(getErrorMessage(err))
      setStatus('error')
    }
  }

  return (
    <div className="text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
        <MailCheck size={32} className="text-blue-700" />
      </div>

      <h1 className="text-3xl font-bold text-slate-900">
        Verify your email
      </h1>

      <p className="mt-4 text-sm leading-6 text-slate-500">
        Confirm your email address to activate your HireHub
        account and access all available features.
      </p>

      {!token && (
        <div
          role="alert"
          className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4 text-left"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            Verification link is missing
          </div>

          <p className="mt-2 text-sm text-red-600">
            Please open the verification link sent to your email.
          </p>
        </div>
      )}

      {token && status === 'pending' && (
        <button
          type="button"
          onClick={handleVerification}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Verify Email Address
          <ArrowRight size={18} />
        </button>
      )}

      {status === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-blue-700"
        >
          <LoaderCircle size={19} className="animate-spin" />
          Verifying your email...
        </div>
      )}

      {status === 'success' && (
        <div
          role="status"
          className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5"
        >
          <CheckCircle2
            size={30}
            className="mx-auto text-green-600"
          />

          <h2 className="mt-3 font-semibold text-green-800">
            Email verified successfully!
          </h2>

          <p className="mt-2 text-sm text-green-700">
            Your HireHub account is now active.
          </p>

          <Link
            to="/login"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Continue to Sign In
            <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5"
        >
          <AlertCircle
            size={28}
            className="mx-auto text-red-600"
          />

          <h2 className="mt-3 font-semibold text-red-800">
            Verification failed
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error}
          </p>

          {token && (
            <button
              type="button"
              onClick={handleVerification}
              disabled={status === 'loading'}
              className="mt-4 font-semibold text-red-700 underline transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Try again
            </button>
          )}
        </div>
      )}

      <p className="mt-8 text-sm text-slate-500">
        Already verified?{' '}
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

export default VerifyEmailPage