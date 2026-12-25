
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  Eye,
  FileText,
  RefreshCw,
  XCircle,
  Video,
  Phone,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  CalendarClock,
} from 'lucide-react'

import applicationService from '../../services/applicationService'
import interviewService from '../../services/interviewService'

const getList = (response) => {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.results)) return response.results
  if (Array.isArray(response?.data)) return response.data
  return []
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

const formatTime = (date) => {
  if (!date) return 'Not available'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available'
  }

  return parsedDate.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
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

const getInterviewStatusStyle = (status) => {
  const styles = {
    SCHEDULED: 'bg-blue-50 text-blue-700',
    RESCHEDULED: 'bg-amber-50 text-amber-700',
    COMPLETED: 'bg-green-50 text-green-700',
    CANCELLED: 'bg-red-50 text-red-700',
    NO_SHOW: 'bg-slate-100 text-slate-600',
  }

  return styles[status] || 'bg-slate-100 text-slate-600'
}

const getOutcomeStyle = (outcome) => {
  const styles = {
    PASSED: 'bg-green-50 text-green-700',
    FAILED: 'bg-red-50 text-red-700',
    PENDING: 'bg-amber-50 text-amber-700',
    ADDITIONAL_ROUND: 'bg-purple-50 text-purple-700',
  }

  return styles[outcome] || 'bg-slate-100 text-slate-600'
}

const getInterviewType = (type) => {
  const types = {
    ONLINE: 'Online interview',
    PHONE: 'Phone interview',
    IN_PERSON: 'In-person interview',
  }

  return types[type] || formatLabel(type)
}

const getInterviewIcon = (type) => {
  if (type === 'ONLINE') return Video
  if (type === 'PHONE') return Phone
  return MapPin
}

const getInterviewApplicationId = (interview) => {
  return (
    interview.application?.id ||
    interview.application_id ||
    interview.application ||
    ''
  )
}

const isUpcomingInterview = (interview) => {
  return (
    ['SCHEDULED', 'RESCHEDULED'].includes(interview.status) &&
    new Date(interview.scheduled_at) >= new Date()
  )
}

function InterviewDetails({ interviews }) {
  if (!interviews.length) return null

  const sortedInterviews = [...interviews].sort(
    (a, b) =>
      new Date(a.scheduled_at) - new Date(b.scheduled_at)
  )

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="mb-4 flex items-center gap-2">
        <CalendarClock size={19} className="text-blue-700" />
        <h4 className="font-semibold text-slate-900">
          Interview details
        </h4>
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          {interviews.length}
        </span>
      </div>

      <div className="space-y-4">
        {sortedInterviews.map((interview) => {
          const TypeIcon = getInterviewIcon(interview.interview_type)

          return (
            <div
              key={interview.id}
              className="rounded-xl border border-blue-100 bg-blue-50/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getInterviewStatusStyle(interview.status)}`}
                  >
                    {formatLabel(interview.status)}
                  </span>

                  {interview.outcome && (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getOutcomeStyle(interview.outcome)}`}
                    >
                      {formatLabel(interview.outcome)}
                    </span>
                  )}
                </div>

                {isUpcomingInterview(interview) && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-blue-700">
                    <CheckCircle2 size={14} />
                    Upcoming
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />
                  <div>
                    <p className="text-xs text-slate-500">
                      Interview date
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatDate(interview.scheduled_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    size={18}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />
                  <div>
                    <p className="text-xs text-slate-500">
                      Time and duration
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatTime(interview.scheduled_at)}
                      {interview.duration_minutes
                        ? ` · ${interview.duration_minutes} minutes`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <TypeIcon
                    size={18}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />
                  <div>
                    <p className="text-xs text-slate-500">
                      Interview type
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {getInterviewType(interview.interview_type)}
                    </p>
                  </div>
                </div>

                {interview.interview_type === 'ONLINE' &&
                  interview.meeting_url && (
                    <div className="flex items-start gap-3">
                      <Video
                        size={18}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          Meeting link
                        </p>
                        <a
                          href={interview.meeting_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 break-all text-sm font-semibold text-blue-700 hover:underline"
                        >
                          Join interview
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    </div>
                  )}

                {interview.interview_type === 'IN_PERSON' &&
                  interview.location && (
                    <div className="flex items-start gap-3">
                      <MapPin
                        size={18}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          Interview location
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {interview.location}
                        </p>
                      </div>
                    </div>
                  )}

                {interview.interview_type === 'PHONE' &&
                  interview.location && (
                    <div className="flex items-start gap-3">
                      <Phone
                        size={18}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          Contact information
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {interview.location}
                        </p>
                      </div>
                    </div>
                  )}
              </div>

              {interview.instructions && (
                <div className="mt-4 rounded-lg bg-white p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    Instructions from employer
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {interview.instructions}
                  </p>
                </div>
              )}

              {interview.feedback && (
                <div className="mt-3 rounded-lg border border-blue-100 bg-white p-3">
                  <p className="text-xs font-semibold text-blue-700">
                    Interview feedback
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {interview.feedback}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [interviewError, setInterviewError] = useState('')

  const [withdrawingId, setWithdrawingId] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  const loadApplications = useCallback(async () => {
    const response = await applicationService.getMyApplications()
    setApplications(getList(response))
  }, [])

  const loadInterviews = useCallback(async () => {
    try {
      const response = await interviewService.getInterviews()
      setInterviews(getList(response))
      setInterviewError('')
    } catch (err) {
      setInterviewError(
        err.response?.data?.detail ||
          'Interview information is temporarily unavailable.'
      )
    }
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      await Promise.all([
        loadApplications(),
        loadInterviews(),
      ])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to load your applications. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [loadApplications, loadInterviews])

  useEffect(() => {
    loadData()
  }, [loadData])

  const interviewsByApplication = useMemo(() => {
    const grouped = {}

    interviews.forEach((interview) => {
      const applicationId = getInterviewApplicationId(interview)

      if (!applicationId) return

      const key = String(applicationId)

      if (!grouped[key]) {
        grouped[key] = []
      }

      grouped[key].push(interview)
    })

    return grouped
  }, [interviews])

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

  const upcomingInterviewCount = interviews.filter(
    isUpcomingInterview
  ).length

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-blue-700">
              Job seeker
            </p>

            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              My Applications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track your job applications, interview schedules, and progress.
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

        {!loading && !error && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                Upcoming interviews
              </p>
              <p className="mt-2 text-3xl font-bold text-indigo-700">
                {upcomingInterviewCount}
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

        {successMessage && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={loadData}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {interviewError && !loading && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <p>{interviewError}</p>
          </div>
        )}

        {loading && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
            <p className="mt-4 text-sm text-slate-500">
              Loading your applications...
            </p>
          </div>
        )}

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

        {!loading && applications.length > 0 && (
          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Application history
              </h2>

              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {applications.map((application) => {
              const applicationInterviews =
                interviewsByApplication[String(application.id)] || []

              return (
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

                  <InterviewDetails interviews={applicationInterviews} />

                  {applicationInterviews.length === 0 && (
                    <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
                      <CalendarDays size={17} className="shrink-0" />
                      No interview has been scheduled for this application yet.
                    </div>
                  )}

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
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default ApplicationsPage