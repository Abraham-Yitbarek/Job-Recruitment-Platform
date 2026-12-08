
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Lock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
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

  if (responseData && typeof responseData === 'object') {
    const messages = Object.entries(responseData)
      .flatMap(([field, value]) => {
        const fieldMessages = Array.isArray(value)
          ? value
          : [value]

        return fieldMessages
          .filter((message) => typeof message === 'string')
          .map((message) =>
            field === 'non_field_errors'
              ? message
              : `${field.replaceAll('_', ' ')}: ${message}`,
          )
      })

    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return 'Unable to reset your password. Your reset link may be invalid or expired.'
}

function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isLoading || success) return

    setError('')

    if (!token) {
      setError('Your password reset link is missing or invalid.')
      return
    }

    if (password !== passwordConfirm) {
      setError('Your passwords do not match.')
      return
    }

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    setIsLoading(true)

    try {
      await authService.confirmPasswordReset({
        token,
        new_password: password,
        confirm_password: passwordConfirm,
      })

      setSuccess(true)
      setPassword('')
      setPasswordConfirm('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordChange = (value) => {
    setPassword(value)
    if (error) setError('')
  }

  const handlePasswordConfirmChange = (value) => {
    setPasswordConfirm(value)
    if (error) setError('')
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
          <Lock size={27} className="text-blue-700" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Reset your password
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Create a new password for your HireHub account.
          Make sure it is strong and secure.
        </p>
      </div>

      {success ? (
        <div className="rounded-xl border border-green-200 bg-green-50 p-5">
          <CheckCircle2 size={30} className="text-green-600" />

          <h2 className="mt-3 font-semibold text-green-800">
            Password reset successful
          </h2>

          <p className="mt-2 text-sm text-green-700">
            Your password has been updated. You can now sign in
            using your new password.
          </p>

          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-2 font-semibold text-green-800 hover:text-green-900"
          >
            Continue to login
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {!token && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <p>
                Your password reset link is missing. Please
                request a new password reset email.
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              New password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Lock size={19} className="text-slate-400" />

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => handlePasswordChange(event.target.value)}
                placeholder="Enter your new password"
                minLength={8}
                required
                disabled={isLoading}
                className="w-full py-3.5 text-sm outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password_confirm"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Confirm new password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Lock size={19} className="text-slate-400" />

              <input
                id="password_confirm"
                type="password"
                autoComplete="new-password"
                value={passwordConfirm}
                onChange={(event) =>
                  handlePasswordConfirmChange(event.target.value)
                }
                placeholder="Confirm your new password"
                minLength={8}
                required
                disabled={isLoading}
                className="w-full py-3.5 text-sm outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!token || isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Resetting password...
              </>
            ) : (
              <>
                Reset Password
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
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

export default ResetPasswordPage