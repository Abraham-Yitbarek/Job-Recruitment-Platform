
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Clock,
  CheckCircle2,
  ExternalLink,
  History,
} from 'lucide-react'

import applicationService from '../../services/applicationService'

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

  return parsedDate.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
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

const getList = (response) => {
  if (Array.isArray(response)) return response
  return response?.results || []
}

function ApplicationDetailsPage() {
  const { id } = useParams()

  const [application, setApplication] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadApplication = async () => {
      setLoading(true)
      setError('')

      try {
        const [applicationData, historyData] = await Promise.all([
          applicationService.getApplication(id),
          applicationService.getApplicationHistory(id),
        ])

        setApplication(applicationData)
        setHistory(getList(historyData))
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            'Unable to load application details. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadApplication()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
          <p className="mt-4 text-sm text-slate-500">
            Loading application details...
          </p>
        </div>
      </div>
    )
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            Unable to load application
          </h2>

          <p className="mt-3 text-sm text-red-600">
            {error || 'The requested application could not be found.'}
          </p>

          <Link
            to="/job-seeker/applications"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft size={17} />
            Back to My Applications
          </Link>
        </div>
      </div>
    )
  }

  const resumeUrl = application.submitted_resume_file
  const resumeFilename =
    application.submitted_resume_filename || 'Submitted resume'

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/job-seeker/applications"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to My Applications
        </Link>

        {/* Application heading */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <BriefcaseBusiness size={26} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {application.job_title || 'Job opportunity'}
                </h1>

                <p className="mt-2 text-sm font-medium text-slate-600">
                  {application.company_name || 'Company'}
                </p>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(application.status)}`}
            >
              {formatLabel(application.status)}
            </span>
          </div>

          <div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-2.5 text-slate-500">
                <CalendarDays size={19} />
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Application submitted
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatDate(application.applied_at)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-2.5 text-slate-500">
                <Clock size={19} />
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Current status
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatLabel(application.status)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Submitted resume */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
              <FileText size={20} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              Submitted Resume
            </h2>
          </div>

          {resumeUrl ? (
            <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3">
                <FileText
                  size={22}
                  className="shrink-0 text-blue-700"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {resumeFilename}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {application.submitted_resume_type || 'Resume'}
                  </p>
                </div>
              </div>

              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit shrink-0 items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                View Resume
                <ExternalLink size={15} />
              </a>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No submitted resume file is available.
            </p>
          )}
        </section>

        {/* Cover letter */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-2.5 text-purple-700">
              <FileText size={20} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              Cover Letter
            </h2>
          </div>

          {application.cover_letter?.trim() ? (
            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {application.cover_letter}
            </p>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No cover letter was included with this application.
            </p>
          )}
        </section>

        {/* Application history */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
              <History size={20} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Application Timeline
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Follow the progress of your application.
              </p>
            </div>
          </div>

          {history.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No status history is available yet.
            </p>
          ) : (
            <div className="mt-7 space-y-6">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="relative flex gap-4"
                >
                  <div className="flex shrink-0 flex-col items-center">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                      <CheckCircle2 size={19} />
                    </div>

                    <div className="mt-2 h-full w-px bg-slate-200" />
                  </div>

                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <h3 className="text-sm font-semibold text-slate-800">
                        {item.previous_status
                          ? `${formatLabel(item.previous_status)} → ${formatLabel(item.new_status)}`
                          : `Application ${formatLabel(item.new_status)}`}
                      </h3>

                      <span className="text-xs text-slate-400">
                        {formatDate(item.created_at)}
                      </span>
                    </div>

                    {item.changed_by_email && (
                      <p className="mt-2 text-xs text-slate-500">
                        Updated by {item.changed_by_email}
                      </p>
                    )}

                    {item.notes && (
                      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ApplicationDetailsPage