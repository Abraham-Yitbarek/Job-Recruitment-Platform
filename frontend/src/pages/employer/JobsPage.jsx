
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Plus,
  Search,
  BriefcaseBusiness,
  MapPin,
  Users,
  CalendarDays,
  Eye,
  Pencil,
  Send,
  RefreshCw,
  Filter,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import jobService from '../../services/jobService'

const statusStyles = {
  PUBLISHED: 'bg-green-50 text-green-700',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-blue-50 text-blue-700',
  DRAFT: 'bg-slate-100 text-slate-600',
  REJECTED: 'bg-red-50 text-red-700',
  CLOSED: 'bg-red-50 text-red-700',
  EXPIRED: 'bg-slate-100 text-slate-600',
}

const statusLabels = {
  PUBLISHED: 'Published',
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  DRAFT: 'Draft',
  REJECTED: 'Rejected',
  CLOSED: 'Closed',
  EXPIRED: 'Expired',
}

const formatStatus = (status) =>
  statusLabels[status] || status?.replaceAll('_', ' ') || 'Unknown'

const formatDate = (date) => {
  if (!date) return 'Not available'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return 'Not available'

  return parsedDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatEmploymentType = (type) => {
  if (!type) return 'Not specified'

  return type
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const getJobLocation = (job) => {
  if (job.location_type === 'REMOTE') return 'Remote'

  return [
    job.city,
    job.region,
    job.country,
  ].filter(Boolean).join(', ') || 'Location not specified'
}

const getErrorMessage = (error) => {
  const data = error?.response?.data

  if (typeof data?.detail === 'string') {
    return data.detail
  }

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .flatMap(([field, messages]) => {
        const values = Array.isArray(messages) ? messages : [messages]

        return values.map(message =>
          `${field}: ${typeof message === 'string'
            ? message
            : JSON.stringify(message)}`
        )
      })
      .join(' ')
  }

  return error?.message || 'Something went wrong. Please try again.'
}

function JobsPage() {
  const location = useLocation()

  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.message || '')
  const [submittingId, setSubmittingId] = useState(null)

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await jobService.getJobs()
      const results = Array.isArray(response)
        ? response
        : response?.results || []

      setJobs(results)
    } catch (err) {
      setError(getErrorMessage(err) || 'Unable to load your job postings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const handleSubmitJob = async (job) => {
    const confirmed = window.confirm(
      `Submit "${job.title}" for administrator approval?`
    )

    if (!confirmed) return

    try {
      setSubmittingId(job.id)
      setError('')
      setSuccess('')

      await jobService.submitJob(job.id)

      setSuccess(`"${job.title}" was submitted for approval successfully.`)

      await loadJobs()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmittingId(null)
    }
  }

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const title = job.title || ''
      const department = job.category?.name || job.department || ''

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        department.toLowerCase().includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || job.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [jobs, search, statusFilter])

  const totalApplications = jobs.reduce(
    (total, job) =>
      total + Number(
        job.applications_count ??
        job.application_count ??
        job.applications ??
        0
      ),
    0
  )

  const summary = [
    { label: 'Total Jobs', value: jobs.length },
    {
      label: 'Published',
      value: jobs.filter((job) => job.status === 'PUBLISHED').length,
    },
    {
      label: 'Pending Approval',
      value: jobs.filter(
        (job) => job.status === 'PENDING_APPROVAL'
      ).length,
    },
    { label: 'Total Applications', value: totalApplications },
  ]

  const statuses = [
    { label: 'All', value: 'All' },
    { label: 'Published', value: 'PUBLISHED' },
    { label: 'Pending Approval', value: 'PENDING_APPROVAL' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Rejected', value: 'REJECTED' },
    { label: 'Closed', value: 'CLOSED' },
    { label: 'Expired', value: 'EXPIRED' },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Recruitment Management
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              My Job Postings
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create, manage, and monitor your company's vacancies.
            </p>
          </div>

          <Link
            to="/employer/jobs/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <Plus size={19} />
            Create New Job
          </Link>
        </div>

        {/* Alerts */}
        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>

            <button
              type="button"
              onClick={() => setSuccess('')}
              className="ml-auto font-semibold"
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>

            <button
              type="button"
              onClick={loadJobs}
              className="ml-auto shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary cards */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm text-slate-500">{item.label}</p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {loading ? '—' : item.value.toLocaleString()}
              </h2>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={19}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search job title or department..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-center gap-3">
              <Filter size={18} className="text-slate-400" />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                {statuses.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label === 'All' ? 'All Statuses' : item.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={loadJobs}
                disabled={loading}
                title="Refresh jobs"
                className="rounded-xl border border-slate-200 p-3 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={loading ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Jobs list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="font-bold text-slate-900">
                All Job Postings
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Showing {filteredJobs.length} job postings
              </p>
            </div>

            <BriefcaseBusiness size={21} className="text-slate-400" />
          </div>

          {loading ? (
            <div className="flex flex-col items-center px-6 py-16 text-slate-500">
              <Loader2 size={30} className="animate-spin text-blue-600" />
              <p className="mt-4 text-sm">Loading your job postings...</p>
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredJobs.map((job) => {
                const canSubmit = ['DRAFT', 'REJECTED'].includes(job.status)
                const isSubmitting = submittingId === job.id

                return (
                  <div
                    key={job.id}
                    className="p-6 transition hover:bg-slate-50/70"
                  >
                    <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-semibold text-slate-900">
                            {job.title}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[job.status] ||
                              'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {formatStatus(job.status)}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                          {job.category?.name || job.department || 'General'}
                          {' '}Department
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {getJobLocation(job)}
                          </span>

                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness size={14} />
                            {formatEmploymentType(job.employment_type)}
                          </span>

                          <span className="flex items-center gap-1">
                            <Users size={14} />
                            {job.applications_count ??
                              job.application_count ??
                              0} applications
                          </span>

                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            {formatDate(job.created_at)}
                          </span>
                        </div>

                        {job.status === 'REJECTED' && job.rejection_reason && (
                          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            <strong>Reason for rejection:</strong>{' '}
                            {job.rejection_reason}
                          </p>
                        )}

                        {job.status === 'PENDING_APPROVAL' && (
                          <p className="mt-3 text-xs text-amber-700">
                            Your job is waiting for administrator review.
                          </p>
                        )}

                        {job.status === 'APPROVED' && (
                          <p className="mt-3 text-xs text-blue-700">
                            Your job has been approved and is awaiting publication.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {canSubmit && (
                          <button
                            type="button"
                            onClick={() => handleSubmitJob(job)}
                            disabled={isSubmitting || submittingId !== null}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSubmitting ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Send size={16} />
                            )}

                            {job.status === 'REJECTED'
                              ? 'Resubmit'
                              : 'Submit for Approval'}
                          </button>
                        )}

                        <Link
                          to={`/jobs/${job.id}`}
                          title="View job"
                          className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
                        >
                          <Eye size={18} />
                        </Link>

                        {['DRAFT', 'REJECTED'].includes(job.status) && (
                          <Link
                            to={`/employer/jobs/${job.id}/edit`}
                            title="Edit job"
                            className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
                          >
                            <Pencil size={18} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <BriefcaseBusiness
                size={35}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 font-semibold text-slate-800">
                {jobs.length === 0
                  ? 'No job postings yet'
                  : 'No jobs found'}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {jobs.length === 0
                  ? 'Create your first job posting to start recruiting.'
                  : 'Try changing your search or status filter.'}
              </p>

              {jobs.length === 0 && (
                <Link
                  to="/employer/jobs/create"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  <Plus size={18} />
                  Create New Job
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default JobsPage