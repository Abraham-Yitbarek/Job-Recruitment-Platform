
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  Eye,
  FileText,
  RefreshCw,
  XCircle,
} from 'lucide-react'

import applicationService from '../../services/applicationService'

const getList = (response) => {
  if (Array.isArray(response)) return response
  return response?.results || []
}

const formatLabel = (value) => {
  if (!value) return 'Unknown'

  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const formatDate = (date) => {
  if (!date) return 'Not available'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available'
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const getStatusStyle = (status) => {
  const styles = {
    SUBMITTED: 'bg-blue-50 text-blue-700',
    UNDER_REVIEW: 'bg-amber-50 text-amber-700',
    SHORTLISTED: 'bg-purple-50 text-purple-700',
    INTERVIEW_SCHEDULED: 'bg-indigo-50 text-indigo-700',
    INTERVIEW_COMPLETED: 'bg-cyan-50 text-cyan-700',
    OFFERED: 'bg-emerald-50 text-emerald-700',
    HIRED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-50 text-red-700',
    WITHDRAWN: 'bg-slate-100 text-slate-600',
  }

  return styles[status] || 'bg-slate-100 text-slate-600'
}

function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [withdrawingId, setWithdrawingId] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    loadApplications()
  }, [])

  const loadApplications = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await applicationService.getMyApplications()
      setApplications(getList(response))
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to load your applications. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleWithdraw = async (application) => {
    const confirmed = window.confirm(
      `Are you sure you want to withdraw your application for "${application.job_title}"?`
    )

    if (!confirmed) return

    setWithdrawingId(application.id)
    setError('')
    setSuccessMessage('')

    try {
      await applicationService.withdrawApplication(application.id)

      setApplications((current) =>
        current.map((item) =>
          item.id === application.id
            ? {
                ...item,
                status: 'WITHDRAWN',
                withdrawn_at: new Date().toISOString(),
              }
            : item
        )
      )

      setSuccessMessage('Your application has been withdrawn.')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to withdraw this application. Please try again.'
      )
    } finally {
      setWithdrawingId(null)
    }
  }

  const canWithdraw = (status) =>
    ['SUBMITTED', 'UNDER_REVIEW'].includes(status)

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Page header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-blue-700">
              Job seeker
            </p>

            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              My Applications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track your job applications and stay updated on their progress.
            </p>
          </div>

          <Link
            to="/jobs"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <BriefcaseBusiness size={18} />
            Browse jobs
          </Link>
        </div>

        {/* Summary */}
        {!loading && !error && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Total applications
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900">
                {applications.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Active applications
              </p>

              <p className="mt-2 text-3xl font-bold text-blue-700">
                {
                  applications.filter((item) =>
                    [
                      'SUBMITTED',
                      'UNDER_REVIEW',
                      'SHORTLISTED',
                      'INTERVIEW_SCHEDULED',
                      'INTERVIEW_COMPLETED',
                      'OFFERED',
                    ].includes(item.status)
                  ).length
                }
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Successful applications
              </p>

              <p className="mt-2 text-3xl font-bold text-emerald-700">
                {
                  applications.filter((item) =>
                    ['OFFERED', 'HIRED'].includes(item.status)
                  ).length
                }
              </p>
            </div>
          </div>
        )}

        {/* Success message */}
        {successMessage && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={loadApplications}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />

            <p className="mt-4 text-sm text-slate-500">
              Loading your applications...
            </p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && applications.length === 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <FileText size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No applications yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              You haven't applied for any jobs yet. Explore available
              opportunities and submit your first application.
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <BriefcaseBusiness size={18} />
              Explore jobs
            </Link>
          </div>
        )}

        {/* Applications list */}
        {!loading && applications.length > 0 && (
          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Application history
              </h2>

              <button
                type="button"
                onClick={loadApplications}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {applications.map((application) => (
              <article
                key={application.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  <div className="flex gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <BriefcaseBusiness size={25} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {application.job_title || 'Job opportunity'}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-slate-600">
                        {application.company_name || 'Company'}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          Applied {formatDate(application.applied_at)}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {formatLabel(application.status)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(application.status)}`}
                  >
                    {formatLabel(application.status)}
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/job-seeker/applications/${application.id}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      <FileText size={16} />
                      Application Details
                    </Link>

                    <Link
                      to={`/jobs/${application.job}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
                    >
                      <Eye size={16} />
                      View job
                    </Link>
                  </div>

                  {canWithdraw(application.status) && (
                    <button
                      type="button"
                      onClick={() => handleWithdraw(application)}
                      disabled={withdrawingId === application.id}
                      className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={16} />

                      {withdrawingId === application.id
                        ? 'Withdrawing...'
                        : 'Withdraw application'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ApplicationsPage