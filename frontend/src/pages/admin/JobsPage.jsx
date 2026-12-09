
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  BriefcaseBusiness,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
  MapPin,
  Building2,
  CalendarDays,
  X,
  History,
  Send,
  ShieldCheck,
} from 'lucide-react'
import jobService from '../../services/jobService'

const STATUSES = [
  'ALL',
  'DRAFT',
  'PENDING_APPROVAL',
  'APPROVED',
  'PUBLISHED',
  'REJECTED',
  'CLOSED',
  'EXPIRED',
]

const STATUS_LABELS = {
  ALL: 'All Jobs',
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  PUBLISHED: 'Published',
  REJECTED: 'Rejected',
  CLOSED: 'Closed',
  EXPIRED: 'Expired',
}

const STATUS_STYLES = {
  DRAFT: 'bg-slate-100 text-slate-700',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-blue-50 text-blue-700',
  PUBLISHED: 'bg-green-50 text-green-700',
  REJECTED: 'bg-red-50 text-red-700',
  CLOSED: 'bg-slate-100 text-slate-600',
  EXPIRED: 'bg-orange-50 text-orange-700',
}

function getErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.message) return data.message

  if (data && typeof data === 'object') {
    const firstValue = Object.values(data)[0]
    if (Array.isArray(firstValue)) return firstValue[0]
    if (typeof firstValue === 'string') return firstValue
  }

  return 'Something went wrong. Please try again.'
}

function formatDate(date) {
  if (!date) return 'Not available'

  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getLocation(job) {
  return [job.city, job.region, job.country]
    .filter(Boolean)
    .join(', ') || 'Location not provided'
}

function formatStatus(status) {
  return STATUS_LABELS[status] || status?.replaceAll('_', ' ')
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
        <Icon size={21} />
      </div>

      <p className="mt-5 text-sm text-slate-500">{label}</p>

      <h2 className="mt-1 text-3xl font-bold text-slate-900">
        {value}
      </h2>
    </div>
  )
}

function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('ALL')
  const [selectedJob, setSelectedJob] = useState(null)
  const [reviewHistory, setReviewHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [modal, setModal] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [reviewNotes, setReviewNotes] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await jobService.getAdminJobs()
      const list = Array.isArray(response)
        ? response
        : response?.results || []

      setJobs(list)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesStatus =
        selectedStatus === 'ALL' || job.status === selectedStatus

      const query = search.trim().toLowerCase()

      const matchesSearch =
        !query ||
        job.title?.toLowerCase().includes(query) ||
        job.company_name?.toLowerCase().includes(query) ||
        job.city?.toLowerCase().includes(query) ||
        job.country?.toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [jobs, search, selectedStatus])

  const statistics = [
    {
      label: 'Total Jobs',
      value: jobs.length,
      icon: BriefcaseBusiness,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Awaiting Approval',
      value: jobs.filter((job) => job.status === 'PENDING_APPROVAL').length,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Published Jobs',
      value: jobs.filter((job) => job.status === 'PUBLISHED').length,
      icon: CheckCircle2,
      color: 'bg-green-50 text-green-700',
    },
    {
      label: 'Rejected Jobs',
      value: jobs.filter((job) => job.status === 'REJECTED').length,
      icon: XCircle,
      color: 'bg-red-50 text-red-700',
    },
  ]

  const openJob = (job) => {
    setSelectedJob(job)
    setModal('details')
    setActionError('')
    setSuccessMessage('')
  }

  const closeModal = () => {
    if (actionLoading) return

    setModal('')
    setSelectedJob(null)
    setReviewHistory([])
    setRejectionReason('')
    setReviewNotes('')
    setActionError('')
  }

  const handleReview = async (decision) => {
    if (!selectedJob) return

    if (decision === 'REJECT' && !rejectionReason.trim()) {
      setActionError('Please provide a reason for rejecting this job.')
      return
    }

    try {
      setActionLoading(true)
      setActionError('')

      await jobService.reviewJob(selectedJob.id, {
        decision,
        notes: decision === 'APPROVE'
          ? reviewNotes.trim()
          : rejectionReason.trim(),
        ...(decision === 'REJECT' && {
          rejection_reason: rejectionReason.trim(),
        }),
      })

      setSuccessMessage(
        decision === 'APPROVE'
          ? 'Job approved successfully.'
          : 'Job rejected successfully.',
      )

      await loadJobs()
      setModal('')
      setSelectedJob(null)
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const handlePublish = async () => {
    if (!selectedJob) return

    try {
      setActionLoading(true)
      setActionError('')

      await jobService.publishJob(selectedJob.id, {
        notes: reviewNotes.trim(),
      })

      setSuccessMessage('Job published successfully.')

      await loadJobs()
      setModal('')
      setSelectedJob(null)
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const openHistory = async (job) => {
    setSelectedJob(job)
    setModal('history')
    setHistoryLoading(true)
    setReviewHistory([])
    setActionError('')

    try {
      const response = await jobService.getJobReviewHistory(job.id)

      setReviewHistory(
        Array.isArray(response)
          ? response
          : response?.results || [],
      )
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setHistoryLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              <ShieldCheck size={17} />
              Platform Administration
            </div>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Jobs Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review, approve, reject, and publish company job postings.
            </p>
          </div>

          <button
            type="button"
            onClick={loadJobs}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh Jobs
          </button>
        </div>

        {successMessage && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            {successMessage}
            <button onClick={() => setSuccessMessage('')} type="button">
              <X size={17} />
            </button>
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-6">
            <h2 className="font-bold text-slate-900">
              Job Postings
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Search and manage all submitted job postings.
            </p>
          </div>

          <div className="space-y-4 border-b border-slate-100 p-5">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-4 top-3 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by job title, company, or location..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {STATUSES.map((status) => (
                <button
                  type="button"
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    selectedStatus === status
                      ? 'bg-blue-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {formatStatus(status)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm text-slate-500">
              {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading job postings...
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={loadJobs}
                className="mt-3 text-sm font-semibold text-blue-700"
              >
                Try again
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="p-12 text-center">
              <BriefcaseBusiness size={35} className="mx-auto text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No jobs found
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <BriefcaseBusiness size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900">
                        {job.title}
                      </h3>

                      <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                        <Building2 size={14} />
                        {job.company_name || 'Company'}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {getLocation(job)}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={13} />
                          {formatDate(job.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[job.status] || STATUS_STYLES.DRAFT}`}>
                      {formatStatus(job.status)}
                    </span>

                    <button
                      type="button"
                      onClick={() => openJob(job)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <Eye size={15} />
                      Details
                    </button>

                    <button
                      type="button"
                      onClick={() => openHistory(job)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <History size={15} />
                      History
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {modal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">

            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  {modal === 'history' ? 'Job Review History' : 'Job Details'}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedJob.title}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {actionError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {actionError}
                </div>
              )}

              {modal === 'history' ? (
                historyLoading ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Loading review history...
                  </p>
                ) : reviewHistory.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No review history is available for this job.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviewHistory.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {formatStatus(item.previous_status || 'NEW')}
                            {' → '}
                            {formatStatus(item.new_status)}
                          </span>

                          <span className="text-xs text-slate-400">
                            {formatDate(item.created_at)}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          Reviewed by: {item.reviewed_by_email || 'Administrator'}
                        </p>

                        {item.notes && (
                          <p className="mt-3 text-sm text-slate-600">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold text-slate-900">
                        {selectedJob.title}
                      </h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[selectedJob.status] || STATUS_STYLES.DRAFT}`}>
                        {formatStatus(selectedJob.status)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      {selectedJob.company_name}
                    </p>
                  </div>

                  <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-400">Location</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {getLocation(selectedJob)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Employment Type</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {formatStatus(selectedJob.employment_type)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Experience Level</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {formatStatus(selectedJob.experience_level)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Application Deadline</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {formatDate(selectedJob.application_deadline)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">Job Description</h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {selectedJob.description || 'No description provided.'}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">Responsibilities</h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {selectedJob.responsibilities || 'Not provided.'}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">Requirements</h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {selectedJob.requirements || 'Not provided.'}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">Required Skills</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedJob.job_skills?.length ? (
                        selectedJob.job_skills.map((item) => (
                          <span
                            key={item.id}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                          >
                            {item.skill_name}
                            {item.is_required ? ' · Required' : ' · Optional'}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400">
                          No skills specified.
                        </p>
                      )}
                    </div>
                  </div>

                  {selectedJob.status === 'REJECTED' && selectedJob.rejection_reason && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                      <h4 className="font-semibold text-red-800">
                        Rejection Reason
                      </h4>
                      <p className="mt-2 text-sm text-red-700">
                        {selectedJob.rejection_reason}
                      </p>
                    </div>
                  )}

                  {selectedJob.status === 'PENDING_APPROVAL' && (
                    <div className="space-y-3 border-t border-slate-100 pt-5">
                      <label className="block text-sm font-semibold text-slate-700">
                        Review Notes
                        <textarea
                          value={reviewNotes}
                          onChange={(event) => setReviewNotes(event.target.value)}
                          rows={3}
                          placeholder="Optional notes about this decision..."
                          className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </label>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleReview('APPROVE')}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <CheckCircle2 size={17} />
                          {actionLoading ? 'Processing...' : 'Approve Job'}
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => {
                            setRejectionReason('')
                            setModal('reject')
                            setActionError('')
                          }}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <XCircle size={17} />
                          Reject Job
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedJob.status === 'APPROVED' && (
                    <div className="space-y-3 border-t border-slate-100 pt-5">
                      <label className="block text-sm font-semibold text-slate-700">
                        Publishing Notes
                        <textarea
                          value={reviewNotes}
                          onChange={(event) => setReviewNotes(event.target.value)}
                          rows={2}
                          placeholder="Optional publishing notes..."
                          className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </label>

                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={handlePublish}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                      >
                        <Send size={17} />
                        {actionLoading ? 'Publishing...' : 'Publish Job'}
                      </button>
                    </div>
                  )}
                </>
              )}

              {modal === 'reject' && (
                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <label className="block text-sm font-semibold text-slate-700">
                    Reason for Rejection
                    <textarea
                      value={rejectionReason}
                      onChange={(event) => setRejectionReason(event.target.value)}
                      rows={4}
                      placeholder="Explain why this job posting is being rejected..."
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-red-500"
                    />
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => setModal('details')}
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleReview('REJECT')}
                      className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobsPage