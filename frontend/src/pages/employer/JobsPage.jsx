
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
  Sparkles,
  FileText,
  Clock,
  TrendingUp,
  ArrowUpRight,
  X,
  ChevronRight,
  Building2,
  RotateCcw,
} from 'lucide-react'

import jobService from '../../services/jobService'

const statusStyles = {
  PUBLISHED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  APPROVED: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  DRAFT: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/20',
  CLOSED: 'bg-red-50 text-red-700 ring-red-600/20',
  EXPIRED: 'bg-slate-100 text-slate-600 ring-slate-500/20',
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

const statusDotStyles = {
  PUBLISHED: 'bg-emerald-500',
  PENDING_APPROVAL: 'bg-amber-500',
  APPROVED: 'bg-blue-500',
  DRAFT: 'bg-slate-400',
  REJECTED: 'bg-red-500',
  CLOSED: 'bg-red-500',
  EXPIRED: 'bg-slate-400',
}

const formatStatus = status =>
  statusLabels[status] || status?.replaceAll('_', ' ') || 'Unknown'

const formatDate = date => {
  if (!date) return 'Not available'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return 'Not available'

  return parsedDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatEmploymentType = type => {
  if (!type) return 'Not specified'

  return type
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const getJobLocation = job => {
  if (job.location_type === 'REMOTE') return 'Remote'

  return [job.city, job.region, job.country]
    .filter(Boolean)
    .join(', ') || 'Location not specified'
}

const getApplicationCount = job =>
  Number(
    job.applications_count ??
    job.application_count ??
    (Array.isArray(job.applications) ? job.applications.length : 0)
  ) || 0

const getErrorMessage = error => {
  const data = error?.response?.data

  if (typeof data?.detail === 'string') {
    return data.detail
  }

  if (data && typeof data === 'object') {
    const messages = Object.entries(data)
      .flatMap(([field, values]) => {
        const items = Array.isArray(values) ? values : [values]

        return items.map(message =>
          `${field}: ${
            typeof message === 'string'
              ? message
              : JSON.stringify(message)
          }`
        )
      })
      .join(' ')

    if (messages) return messages
  }

  return error?.message || 'Something went wrong. Please try again.'
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      {action}
    </div>
  )
}

function StatCard({
  label,
  value,
  description,
  Icon,
  iconStyle,
  accent,
  loading,
}) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/[0.05]">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />

      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle} transition duration-300 group-hover:scale-105`}>
          <Icon size={21} strokeWidth={1.9} />
        </div>

        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-300 transition group-hover:bg-blue-50 group-hover:text-blue-600">
          <TrendingUp size={16} />
        </span>
      </div>

      <div className="mt-5">
        <p className="text-3xl font-bold tracking-tight text-slate-900">
          {loading ? '—' : Number(value || 0).toLocaleString()}
        </p>

        <h3 className="mt-1 text-sm font-semibold text-slate-700">
          {label}
        </h3>

        <p className="mt-1.5 text-xs text-slate-400">
          {description}
        </p>
      </div>
    </article>
  )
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

  const handleSubmitJob = async job => {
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

  const counts = useMemo(() => {
    return {
      All: jobs.length,
      PUBLISHED: jobs.filter(job => job.status === 'PUBLISHED').length,
      PENDING_APPROVAL: jobs.filter(job => job.status === 'PENDING_APPROVAL').length,
      DRAFT: jobs.filter(job => job.status === 'DRAFT').length,
      REJECTED: jobs.filter(job => job.status === 'REJECTED').length,
    }
  }, [jobs])

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase()

    return jobs.filter(job => {
      const title = job.title || ''
      const department = job.category?.name || job.department || ''
      const company = job.company?.name || ''

      const matchesSearch =
        !query ||
        title.toLowerCase().includes(query) ||
        department.toLowerCase().includes(query) ||
        company.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'All' || job.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [jobs, search, statusFilter])

  const totalApplications = jobs.reduce(
    (total, job) => total + getApplicationCount(job),
    0
  )

  const summary = [
    {
      label: 'Total Jobs',
      value: jobs.length,
      description: 'All your job postings',
      Icon: BriefcaseBusiness,
      iconStyle: 'bg-blue-50 text-blue-700',
      accent: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Published',
      value: counts.PUBLISHED,
      description: 'Currently visible to candidates',
      Icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-emerald-700',
      accent: 'from-emerald-500 to-emerald-600',
    },
    {
      label: 'Pending Approval',
      value: counts.PENDING_APPROVAL,
      description: 'Waiting for administrator review',
      Icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-700',
      accent: 'from-amber-400 to-amber-500',
    },
    {
      label: 'Total Applications',
      value: totalApplications,
      description: 'Across all job postings',
      Icon: FileText,
      iconStyle: 'bg-violet-50 text-violet-700',
      accent: 'from-violet-500 to-violet-600',
    },
  ]

  const statusTabs = [
    { label: 'All Jobs', value: 'All' },
    { label: 'Published', value: 'PUBLISHED' },
    { label: 'Pending', value: 'PENDING_APPROVAL' },
    { label: 'Drafts', value: 'DRAFT' },
    { label: 'Rejected', value: 'REJECTED' },
  ]

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'All'

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">

        {/* Page header */}
        <header className="relative mb-8 overflow-hidden rounded-3xl border border-blue-100/80 bg-gradient-to-br from-white via-white to-blue-50/80 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-100/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-100/40 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5">
                <Sparkles size={13} className="text-blue-700" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Employer Workspace
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px]">
                My Job Postings
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                Manage your vacancies, monitor applications, and keep your
                recruitment process moving forward.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {loading ? 'Loading activity...' : `${counts.PUBLISHED} published jobs`}
                </span>

                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  {loading ? ' ' : `${counts.PENDING_APPROVAL} awaiting review`}
                </span>
              </div>
            </div>

            <div className="relative flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <button
                type="button"
                onClick={loadJobs}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>

              <Link
                to="/employer/jobs/create"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-md shadow-blue-700/15 transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <Plus size={18} />
                Create New Job
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </header>

        {/* Alerts */}
        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 size={19} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-emerald-800">
                Successfully completed
              </p>
              <p className="mt-1 text-sm leading-5 text-emerald-700">
                {success}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSuccess('')}
              className="rounded-lg p-1 text-emerald-600 transition hover:bg-emerald-50"
              aria-label="Dismiss success message"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-white p-4 shadow-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle size={19} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-red-800">
                Something went wrong
              </p>
              <p className="mt-1 text-sm leading-5 text-red-700">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={loadJobs}
              disabled={loading}
              className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-10">
          <SectionHeading
            title="Job Statistics"
            description="An overview of your company's recruitment activity."
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summary.map(item => (
              <StatCard
                key={item.label}
                {...item}
                loading={loading}
              />
            ))}
          </div>
        </section>

        {/* Job management */}
        <section>
          <SectionHeading
            title="Manage Job Postings"
            description="Find and manage your company's vacancies."
            action={
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
                <BriefcaseBusiness size={14} />
                {loading ? '...' : `${jobs.length} total jobs`}
              </span>
            }
          />

          {/* Search and filters */}
          <div className="mb-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search job title, department, or company..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Filter size={15} />
                  Filter
                </span>

                {statusTabs.map(tab => {
                  const active = statusFilter === tab.value
                  const count = counts[tab.value]

                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setStatusFilter(tab.value)}
                      className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                        active
                          ? 'bg-blue-700 text-white shadow-sm shadow-blue-700/20'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {tab.label}
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          active
                            ? 'bg-white/15 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {loading ? '—' : count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-600">
                    Active filters:
                  </span>

                  {search.trim() && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-600">
                      Search: {search}
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Remove search filter"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {statusFilter !== 'All' && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-600">
                      {formatStatus(statusFilter)}
                      <button
                        type="button"
                        onClick={() => setStatusFilter('All')}
                        aria-label="Remove status filter"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition hover:text-blue-900"
                >
                  <RotateCcw size={13} />
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Job listings */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold tracking-tight text-slate-900">
                    All Job Postings
                  </h2>

                  {!loading && (
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                      {filteredJobs.length} RESULTS
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Showing {filteredJobs.length} of {jobs.length} job postings
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Building2 size={15} />
                Company vacancies
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center px-6 py-20 text-slate-500">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
                  <Loader2 size={28} className="animate-spin text-blue-700" />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-700">
                  Loading your job postings...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Please wait while we retrieve your jobs.
                </p>
              </div>
            ) : filteredJobs.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {filteredJobs.map(job => {
                  const canSubmit = ['DRAFT', 'REJECTED'].includes(job.status)

                  const canEdit = [
                    'DRAFT',
                    'REJECTED',
                    'APPROVED',
                    'PUBLISHED',
                  ].includes(job.status)

                  const isSubmitting = submittingId === job.id
                  const published = job.status === 'PUBLISHED'

                  return (
                    <article
                      key={job.id}
                      className="group relative p-5 transition duration-200 hover:bg-slate-50/70 sm:p-6"
                    >
                      <div className="absolute bottom-5 left-0 top-5 w-1 rounded-r-full bg-transparent transition group-hover:bg-blue-500" />

                      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-base font-bold text-slate-900 transition group-hover:text-blue-700 sm:text-[17px]">
                              {job.title}
                            </h3>

                            {published && (
                              <CheckCircle2
                                size={15}
                                className="shrink-0 text-emerald-600"
                              />
                            )}

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ${
                                statusStyles[job.status] ||
                                'bg-slate-100 text-slate-600 ring-slate-500/20'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  statusDotStyles[job.status] || 'bg-slate-400'
                                }`}
                              />
                              {formatStatus(job.status)}
                            </span>
                          </div>

                          <p className="mt-2 text-sm font-medium text-slate-500">
                            {job.category?.name || job.department || 'General'} Department
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={14} className="shrink-0 text-slate-400" />
                              {getJobLocation(job)}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <BriefcaseBusiness size={14} className="shrink-0 text-slate-400" />
                              {formatEmploymentType(job.employment_type)}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <Users size={14} className="shrink-0 text-slate-400" />
                              {getApplicationCount(job)} applications
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays size={14} className="shrink-0 text-slate-400" />
                              Posted {formatDate(job.created_at)}
                            </span>
                          </div>

                          {job.status === 'REJECTED' && job.rejection_reason && (
                            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50/80 p-3 text-sm text-red-700">
                              <AlertCircle size={16} className="mt-0.5 shrink-0" />
                              <p className="leading-5">
                                <strong>Reason for rejection:</strong>{' '}
                                {job.rejection_reason}
                              </p>
                            </div>
                          )}

                          {job.status === 'PENDING_APPROVAL' && (
                            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                              <Clock size={14} />
                              Waiting for administrator review
                            </div>
                          )}

                          {job.status === 'APPROVED' && (
                            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                              <CheckCircle2 size={14} />
                              Approved and awaiting publication
                            </div>
                          )}

                          {job.status === 'PUBLISHED' && (
                            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={14} />
                              Editing this job will require administrator reapproval.
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 xl:border-0 xl:pt-0">
                          {canSubmit && (
                            <button
                              type="button"
                              onClick={() => handleSubmitJob(job)}
                              disabled={isSubmitting || submittingId !== null}
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isSubmitting ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Send size={15} />
                              )}

                              {job.status === 'REJECTED' ? 'Resubmit' : 'Submit for Approval'}
                            </button>
                          )}

                          <Link
                            to={`/jobs/${job.id}`}
                            title="View job"
                            aria-label={`View ${job.title}`}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Eye size={16} />
                            <span className="hidden sm:inline">View</span>
                          </Link>

                          {canEdit && (
                            <Link
                              to={`/employer/jobs/${job.id}/edit`}
                              title="Edit job"
                              aria-label={`Edit ${job.title}`}
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={15} />
                              <span className="hidden sm:inline">Edit</span>
                            </Link>
                          )}

                          <ChevronRight
                            size={17}
                            className="hidden text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-500 xl:block"
                          />
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <BriefcaseBusiness size={29} />
                </div>

                <h3 className="mt-5 text-base font-bold text-slate-900">
                  {jobs.length === 0
                    ? 'No job postings yet'
                    : 'No matching jobs found'}
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  {jobs.length === 0
                    ? 'Create your first job posting to start recruiting and connect with qualified candidates.'
                    : 'Try adjusting your search or status filters to find the job postings you are looking for.'}
                </p>

                {jobs.length === 0 ? (
                  <Link
                    to="/employer/jobs/create"
                    className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md"
                  >
                    <Plus size={17} />
                    Create Your First Job
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <RotateCcw size={14} />
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <div className="mt-9 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-5 text-xs text-slate-400 sm:flex-row">
          <p>HireHub Employer Workspace</p>
          <p>Manage your recruitment activities in one place.</p>
        </div>
      </div>
    </div>
  )
}

export default JobsPage