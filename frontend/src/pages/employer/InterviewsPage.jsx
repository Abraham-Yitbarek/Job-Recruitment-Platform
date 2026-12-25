
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock,
  Video,
  Phone,
  MapPin,
  Plus,
  Search,
  RefreshCw,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  BriefcaseBusiness,
  CalendarClock,
  Pencil,
  Trash2,
  ClipboardList,
  ExternalLink,
  LoaderCircle,
  UserRound,
  ChevronDown,
  Sparkles,
  BellRing,
  Mail,
  ArrowUpRight,
} from 'lucide-react'

import interviewService from '../../services/interviewService'
import applicationService from '../../services/applicationService'
import companyService from '../../services/companyService'

const INITIAL_FORM = {
  application: '',
  interview_type: 'ONLINE',
  scheduled_at: '',
  duration_minutes: 30,
  location: '',
  meeting_url: '',
  instructions: '',
  outcome: 'PENDING',
  feedback: '',
}

const getList = response => {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.results)) return response.results
  if (Array.isArray(response?.data)) return response.data
  return []
}

const getCompanyId = item =>
  item?.company?.id ||
  item?.company_id ||
  item?.company?.company_id ||
  item?.id ||
  ''

const getCompanyName = item =>
  item?.company?.name ||
  item?.company_name ||
  item?.name ||
  'Company'

const getErrorMessage = error => {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (typeof data?.detail === 'string') return data.detail

  if (data && typeof data === 'object') {
    const firstError = Object.values(data).flat(Infinity)[0]
    if (firstError) return String(firstError)
  }

  return error?.message || 'Something went wrong. Please try again.'
}

const toLocalDateTime = date => {
  if (!date) return ''

  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return ''

  const offset = value.getTimezoneOffset() * 60000
  return new Date(value.getTime() - offset).toISOString().slice(0, 16)
}

const formatDate = date => {
  if (!date) return 'Not scheduled'

  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return 'Invalid date'

  return value.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatTime = date => {
  if (!date) return ''

  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return ''

  return value.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

const getDateKey = date => {
  const value = new Date(date)

  if (Number.isNaN(value.getTime())) return 'unscheduled'

  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(
    value.getDate(),
  ).padStart(2, '0')}`
}

const isUpcoming = interview => {
  const date = new Date(interview.scheduled_at)

  return (
    !Number.isNaN(date.getTime()) &&
    interview.status !== 'CANCELLED' &&
    interview.status !== 'COMPLETED' &&
    interview.status !== 'NO_SHOW' &&
    date >= new Date()
  )
}

const getStatusStyle = status => {
  const styles = {
    SCHEDULED: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    RESCHEDULED: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    CANCELLED: 'bg-red-50 text-red-700 ring-red-600/20',
    NO_SHOW: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  }

  return styles[status] || 'bg-slate-100 text-slate-600 ring-slate-500/20'
}

const getOutcomeStyle = outcome => {
  const styles = {
    PASSED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    FAILED: 'bg-red-50 text-red-700 ring-red-600/20',
    PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    ADDITIONAL_ROUND: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  }

  return styles[outcome] || 'bg-slate-100 text-slate-600 ring-slate-500/20'
}

const getTypeIcon = type => {
  if (type === 'ONLINE') return Video
  if (type === 'PHONE') return Phone
  return MapPin
}

const getTypeLabel = type => {
  const labels = {
    ONLINE: 'Online',
    PHONE: 'Phone',
    IN_PERSON: 'In person',
  }

  return labels[type] || type
}

const getApplicantName = interview =>
  interview.applicant_name ||
  interview.application?.applicant_name ||
  interview.application?.applicant?.full_name ||
  interview.application?.applicant_email ||
  interview.applicant_email ||
  'Candidate'

const getJobTitle = interview =>
  interview.job_title ||
  interview.application?.job_title ||
  interview.application?.job?.title ||
  'Job application'

const getCandidateEmail = interview =>
  interview.applicant_email ||
  interview.application?.applicant_email ||
  interview.application?.applicant?.email ||
  ''

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'

const labelClass =
  'mb-2 block text-sm font-semibold text-slate-700'

function SectionHeading({
  icon: Icon,
  title,
  description,
  iconClass = 'bg-blue-50 text-blue-700',
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
        <Icon size={21} />
      </div>

      <div className="min-w-0">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-5 text-slate-500">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}

function FeedbackMessage({ error, onDismiss }) {
  if (!error) return null

  return (
    <div
      role="alert"
      className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={19} className="mt-0.5 shrink-0" />
        <p>{error}</p>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-lg p-1 transition hover:bg-red-100"
          aria-label="Dismiss error"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}

function InterviewModal({
  open,
  onClose,
  onSubmit,
  applications,
  initialData,
  submitting,
}) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return

    if (initialData) {
      setForm({
        application:
          initialData.application || initialData.application_id || '',
        interview_type: initialData.interview_type || 'ONLINE',
        scheduled_at: toLocalDateTime(initialData.scheduled_at),
        duration_minutes: initialData.duration_minutes || 30,
        location: initialData.location || '',
        meeting_url: initialData.meeting_url || '',
        instructions: initialData.instructions || '',
        outcome: initialData.outcome || 'PENDING',
        feedback: initialData.feedback || '',
      })
    } else {
      setForm({ ...INITIAL_FORM })
    }

    setError('')
  }, [open, initialData])

  if (!open) return null

  const editing = Boolean(initialData)

  const updateField = (field, value) => {
    setForm(current => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')

    if (!editing && !form.application) {
      setError('Please select an applicant.')
      return
    }

    if (!form.scheduled_at) {
      setError('Please select an interview date and time.')
      return
    }

    if (form.interview_type === 'ONLINE' && !form.meeting_url.trim()) {
      setError('Please enter the online meeting URL.')
      return
    }

    if (form.interview_type === 'IN_PERSON' && !form.location.trim()) {
      setError('Please enter the interview location.')
      return
    }

    const scheduledAt = new Date(form.scheduled_at)

    if (Number.isNaN(scheduledAt.getTime())) {
      setError('Please enter a valid date and time.')
      return
    }

    if (!editing && scheduledAt <= new Date()) {
      setError('The interview must be scheduled in the future.')
      return
    }

    if (Number(form.duration_minutes) <= 0) {
      setError('Interview duration must be greater than zero.')
      return
    }

    const payload = {
      interview_type: form.interview_type,
      scheduled_at: scheduledAt.toISOString(),
      duration_minutes: Number(form.duration_minutes),
      location: form.interview_type === 'IN_PERSON' ? form.location : '',
      meeting_url: form.interview_type === 'ONLINE' ? form.meeting_url : '',
      instructions: form.instructions,
      outcome: form.outcome,
      feedback: form.feedback,
    }

    if (!editing) {
      payload.application = form.application
    }

    try {
      await onSubmit(payload)
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-7">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1">
              <Sparkles size={13} className="text-blue-700" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                Interview Workspace
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {editing ? 'Edit Interview' : 'Schedule an Interview'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {editing
                ? 'Update the schedule, outcome, and candidate feedback.'
                : 'Create an interview invitation for a shortlisted candidate.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-400 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7"
        >
          {!editing && (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <SectionHeading
                icon={UserRound}
                title="Candidate"
                description="Choose the shortlisted candidate for this interview."
              />

              <div className="mt-5">
                <label className={labelClass}>Select application *</label>

                <select
                  required
                  value={form.application}
                  onChange={event =>
                    updateField('application', event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Choose a candidate application</option>
                  {applications.map(application => (
                    <option key={application.id} value={application.id}>
                      {application.applicant_name ||
                        application.applicant_email ||
                        'Candidate'}{' '}
                      — {application.job_title || 'Job application'}
                    </option>
                  ))}
                </select>

                {applications.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    No shortlisted applications are available for scheduling.
                  </p>
                )}
              </div>
            </section>
          )}

          <section>
            <SectionHeading
              icon={Video}
              title="Interview Format"
              description="Choose how the interview will take place."
            />

            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { value: 'ONLINE', label: 'Online', Icon: Video },
                { value: 'PHONE', label: 'Phone', Icon: Phone },
                { value: 'IN_PERSON', label: 'In person', Icon: MapPin },
              ].map(({ value, label, Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => updateField('interview_type', value)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border px-2 py-4 text-sm font-semibold transition ${
                    form.interview_type === value
                      ? 'border-blue-300 bg-blue-50 text-blue-700 ring-2 ring-blue-500/10'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700'
                  }`}
                >
                  <Icon size={20} />
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading
              icon={CalendarClock}
              title="Date and Duration"
              description="Set the interview start time and expected duration."
            />

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Date and Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={form.scheduled_at}
                  onChange={event =>
                    updateField('scheduled_at', event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Duration (minutes) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.duration_minutes}
                  onChange={event =>
                    updateField('duration_minutes', event.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {(form.interview_type === 'ONLINE' ||
            form.interview_type === 'IN_PERSON') && (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <SectionHeading
                icon={form.interview_type === 'ONLINE' ? Video : MapPin}
                title={
                  form.interview_type === 'ONLINE'
                    ? 'Meeting Details'
                    : 'Location Details'
                }
                description={
                  form.interview_type === 'ONLINE'
                    ? 'Provide the link candidates will use to join.'
                    : 'Provide the physical interview location.'
                }
              />

              <div className="mt-5">
                {form.interview_type === 'ONLINE' ? (
                  <>
                    <label className={labelClass}>Meeting URL *</label>
                    <input
                      type="url"
                      required
                      value={form.meeting_url}
                      onChange={event =>
                        updateField('meeting_url', event.target.value)
                      }
                      placeholder="https://meet.google.com/..."
                      className={inputClass}
                    />
                  </>
                ) : (
                  <>
                    <label className={labelClass}>Interview Location *</label>
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={event =>
                        updateField('location', event.target.value)
                      }
                      placeholder="Office address or meeting room"
                      className={inputClass}
                    />
                  </>
                )}
              </div>
            </section>
          )}

          <section>
            <SectionHeading
              icon={ClipboardList}
              title="Candidate Instructions"
              description="Add preparation instructions or other details."
            />

            <textarea
              rows={3}
              value={form.instructions}
              onChange={event =>
                updateField('instructions', event.target.value)
              }
              placeholder="Tell the candidate how to prepare for the interview..."
              className={`${inputClass} mt-5 resize-y`}
            />
          </section>

          {editing && (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <SectionHeading
                icon={CheckCircle2}
                title="Interview Evaluation"
                description="Record the result and feedback for this candidate."
                iconClass="bg-emerald-50 text-emerald-700"
              />

              <div className="mt-5 space-y-5">
                <div>
                  <label className={labelClass}>Outcome</label>
                  <select
                    value={form.outcome}
                    onChange={event =>
                      updateField('outcome', event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="PASSED">Passed</option>
                    <option value="FAILED">Failed</option>
                    <option value="ADDITIONAL_ROUND">
                      Additional round required
                    </option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Interview Feedback</label>
                  <textarea
                    rows={3}
                    value={form.feedback}
                    onChange={event =>
                      updateField('feedback', event.target.value)
                    }
                    placeholder="Record the interview feedback..."
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>
            </section>
          )}

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || (!editing && applications.length === 0)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <CalendarDays size={17} />
              )}
              {submitting
                ? 'Saving...'
                : editing
                  ? 'Save Changes'
                  : 'Schedule Interview'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function InterviewRow({ interview, onEdit, onCancel, onComplete }) {
  const TypeIcon = getTypeIcon(interview.interview_type)
  const upcoming = isUpcoming(interview)
  const status = interview.status || 'SCHEDULED'

  const date = new Date(interview.scheduled_at)
  const validDate = !Number.isNaN(date.getTime())

  return (
    <article className="group relative grid gap-5 border-b border-slate-100 px-4 py-5 transition-colors last:border-b-0 hover:bg-slate-50/70 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:px-6 sm:py-6">
      <div className="flex items-center gap-4 sm:block sm:border-r sm:border-slate-100 sm:pr-5">
        <div className="flex h-[76px] w-[76px] shrink-0 flex-col items-center justify-center rounded-2xl border border-blue-100 bg-blue-50/70 sm:h-[88px] sm:w-[88px]">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
            {validDate
              ? date.toLocaleDateString(undefined, { month: 'short' })
              : 'Date'}
          </span>

          <span className="mt-0.5 text-3xl font-extrabold leading-none tracking-tight text-slate-900">
            {validDate ? date.getDate() : '--'}
          </span>

          <span className="mt-1 text-xs font-semibold text-slate-500">
            {validDate
              ? date.toLocaleDateString(undefined, { weekday: 'short' })
              : 'Unknown'}
          </span>
        </div>

        <div className="min-w-0 sm:mt-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-blue-700">
            <Clock size={14} />
            {formatTime(interview.scheduled_at) || 'No time'}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {interview.duration_minutes
              ? `${interview.duration_minutes} minutes`
              : 'Duration not set'}
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide ring-1 ${getStatusStyle(status)}`}
          >
            {status.replaceAll('_', ' ')}
          </span>

          {interview.outcome && interview.outcome !== 'PENDING' && (
            <span
              className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide ring-1 ${getOutcomeStyle(interview.outcome)}`}
            >
              {interview.outcome.replaceAll('_', ' ')}
            </span>
          )}
        </div>

        <div className="mt-4 flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-700">
            <UserRound size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-bold tracking-tight text-slate-900">
              {getApplicantName(interview)}
            </h3>

            <p className="mt-1 truncate text-sm font-medium text-slate-600">
              {getJobTitle(interview)}
            </p>

            {getCandidateEmail(interview) && (
              <p className="mt-1 truncate text-xs text-slate-400">
                {getCandidateEmail(interview)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
            <TypeIcon size={14} className="text-blue-700" />
            {getTypeLabel(interview.interview_type)}
          </span>

          {interview.interview_type === 'ONLINE' &&
            interview.meeting_url && (
              <a
                href={interview.meeting_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
              >
                <ExternalLink size={13} />
                Open Meeting
              </a>
            )}

          {interview.interview_type !== 'ONLINE' &&
            interview.location && (
              <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
                <MapPin size={13} className="shrink-0 text-slate-400" />
                <span className="truncate">{interview.location}</span>
              </span>
            )}
        </div>

        {(interview.instructions || interview.feedback) && (
          <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            {interview.instructions && (
              <p className="line-clamp-2 text-xs leading-5 text-slate-500">
                <span className="font-semibold text-slate-700">
                  Instructions:
                </span>{' '}
                {interview.instructions}
              </p>
            )}

            {interview.feedback && (
              <p className="line-clamp-2 text-xs leading-5 text-slate-500">
                <span className="font-semibold text-slate-700">
                  Feedback:
                </span>{' '}
                {interview.feedback}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-row items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:min-w-[150px] sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(interview)}
            disabled={status === 'CANCELLED' || status === 'COMPLETED'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-30"
            title="Edit interview"
            aria-label="Edit interview"
          >
            <Pencil size={16} />
          </button>

          {status !== 'CANCELLED' &&
            status !== 'COMPLETED' &&
            status !== 'NO_SHOW' && (
              <button
                type="button"
                onClick={() => onCancel(interview)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                title="Cancel interview"
                aria-label="Cancel interview"
              >
                <Trash2 size={16} />
              </button>
            )}
        </div>

        {upcoming && (
          <button
            type="button"
            onClick={() => onComplete(interview)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <CheckCircle2 size={15} />
            Mark Completed
          </button>
        )}
      </div>
    </article>
  )
}

function StatItem({ label, value, Icon, color, iconBackground }) {
  return (
    <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color} ${iconBackground}`}
      >
        <Icon size={20} />
      </div>

      <div className="min-w-0">
        <p className="text-xl font-bold leading-none tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1.5 truncate text-xs font-medium text-slate-500">
          {label}
        </p>
      </div>
    </div>
  )
}

function CandidateNotifications() {
  return (
    <section className="relative mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet-50/70 blur-3xl" />

      <div className="relative p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-violet-50 text-violet-700">
            <BellRing size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Candidate Notifications
              </h2>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Automated updates
              </span>
            </div>

            <p className="mt-1.5 text-sm leading-6 text-slate-500">
              Keep candidates informed at every stage of the interview process.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">
              <Mail size={17} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Email updates
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Candidates receive email notifications about interview
                scheduling changes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-violet-700 shadow-sm">
              <BellRing size={17} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">
                In-app notifications
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Important interview updates are also delivered inside HireHub.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-blue-700" />
          <p className="text-xs leading-5 text-blue-800">
            Make sure interview dates, meeting links, locations, and
            instructions are accurate before sending invitations. Candidates
            are notified when interviews are scheduled, rescheduled, or
            cancelled.
          </p>
        </div>
      </div>
    </section>
  )
}

export default function InterviewsPage() {
  const [companies, setCompanies] = useState([])
  const [selectedCompanyId, setSelectedCompanyId] = useState('')
  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])

  const [loading, setLoading] = useState(true)
  const [applicationsLoading, setApplicationsLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingInterview, setEditingInterview] = useState(null)

  const loadInterviews = useCallback(async () => {
    const response = await interviewService.getInterviews()
    setInterviews(getList(response))
  }, [])

  const loadCompanies = useCallback(async () => {
    const response = await companyService.getCompanies()
    const list = getList(response)

    setCompanies(list)

    if (list.length > 0) {
      const firstId = getCompanyId(list[0])
      setSelectedCompanyId(current => current || firstId)
    }
  }, [])

  const loadApplications = useCallback(async companyId => {
    if (!companyId) {
      setApplications([])
      return
    }

    setApplicationsLoading(true)

    try {
      const response =
        await applicationService.getCompanyApplications(companyId)

      const list = getList(response)

      setApplications(
        list.filter(application =>
          ['SHORTLISTED', 'INTERVIEW_SCHEDULED'].includes(
            String(application.status || '').toUpperCase(),
          ),
        ),
      )
    } catch (loadError) {
      setError(getErrorMessage(loadError))
    } finally {
      setApplicationsLoading(false)
    }
  }, [])

  const refreshPage = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      await Promise.all([loadCompanies(), loadInterviews()])
    } catch (loadError) {
      setError(getErrorMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [loadCompanies, loadInterviews])

  useEffect(() => {
    refreshPage()
  }, [refreshPage])

  useEffect(() => {
    if (selectedCompanyId) {
      loadApplications(selectedCompanyId)
    }
  }, [selectedCompanyId, loadApplications])

  const filteredInterviews = useMemo(() => {
    let result = [...interviews]

    if (activeFilter === 'UPCOMING') {
      result = result.filter(isUpcoming)
    } else if (activeFilter === 'COMPLETED') {
      result = result.filter(item => item.status === 'COMPLETED')
    } else if (activeFilter === 'CANCELLED') {
      result = result.filter(item => item.status === 'CANCELLED')
    }

    const query = search.trim().toLowerCase()

    if (query) {
      result = result.filter(item => {
        const searchable = [
          getApplicantName(item),
          getCandidateEmail(item),
          getJobTitle(item),
          item.company_name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return searchable.includes(query)
      })
    }

    return result.sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() -
        new Date(b.scheduled_at).getTime(),
    )
  }, [interviews, activeFilter, search])

  const groupedInterviews = useMemo(() => {
    const groups = new Map()

    filteredInterviews.forEach(interview => {
      const key = getDateKey(interview.scheduled_at)

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label: formatDate(interview.scheduled_at),
          interviews: [],
        })
      }

      groups.get(key).interviews.push(interview)
    })

    return Array.from(groups.values())
  }, [filteredInterviews])

  const stats = useMemo(
    () => ({
      total: interviews.length,
      upcoming: interviews.filter(isUpcoming).length,
      completed: interviews.filter(item => item.status === 'COMPLETED')
        .length,
      cancelled: interviews.filter(item => item.status === 'CANCELLED')
        .length,
    }),
    [interviews],
  )

  const handleCreate = async payload => {
    setSubmitting(true)

    try {
      await interviewService.scheduleInterview(payload)
      setModalOpen(false)
      setEditingInterview(null)

      await Promise.all([
        loadInterviews(),
        loadApplications(selectedCompanyId),
      ])
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdate = async payload => {
    if (!editingInterview) return

    setSubmitting(true)

    try {
      await interviewService.updateInterview(editingInterview.id, payload)
      setModalOpen(false)
      setEditingInterview(null)
      await loadInterviews()
    } finally {
      setSubmitting(false)
    }
  }

  const openCreateModal = () => {
    setEditingInterview(null)
    setModalOpen(true)
  }

  const openEditModal = interview => {
    setEditingInterview(interview)
    setModalOpen(true)
  }

  const handleCancel = async interview => {
    const confirmed = window.confirm(
      `Cancel the interview with ${getApplicantName(
        interview,
      )}? The candidate will be notified.`,
    )

    if (!confirmed) return

    try {
      setError('')
      await interviewService.cancelInterview(interview.id)
      await loadInterviews()
    } catch (cancelError) {
      setError(getErrorMessage(cancelError))
    }
  }

  const handleComplete = async interview => {
    const confirmed = window.confirm(
      `Mark the interview with ${getApplicantName(
        interview,
      )} as completed?`,
    )

    if (!confirmed) return

    try {
      setError('')

      await interviewService.updateInterview(interview.id, {
        status: 'COMPLETED',
        outcome: interview.outcome || 'PENDING',
      })

      await loadInterviews()
    } catch (updateError) {
      setError(getErrorMessage(updateError))
    }
  }

  const companyOptions = companies
    .map(company => ({
      id: getCompanyId(company),
      name: getCompanyName(company),
    }))
    .filter(company => company.id)

  const hasCompany = companyOptions.length > 0

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f6f8fc]">
        <div className="text-center">
          <LoaderCircle
            size={34}
            className="mx-auto animate-spin text-blue-700"
          />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading interview schedule...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <header className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5">
            <BriefcaseBusiness size={14} className="text-blue-700" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Recruitment Management
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
            Interviews
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Manage your interview schedule, candidate meetings, and evaluation
            records in one place.
          </p>
        </header>

        <FeedbackMessage
          error={error}
          onDismiss={() => setError('')}
        />

        {hasCompany && (
          <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1">
                {companyOptions.length > 1 ? (
                  <>
                    <label className={labelClass}>Current Company</label>

                    <div className="relative max-w-md">
                      <select
                        value={selectedCompanyId}
                        onChange={event =>
                          setSelectedCompanyId(event.target.value)
                        }
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        {companyOptions.map(company => (
                          <option key={company.id} value={company.id}>
                            {company.name}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Current Company
                    </p>
                    <p className="mt-2 text-base font-bold text-slate-900">
                      {companyOptions[0]?.name}
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  <Users size={14} />
                  {applicationsLoading
                    ? 'Loading applications...'
                    : `${applications.length} eligible applications`}
                </span>

                <button
                  type="button"
                  onClick={refreshPage}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={openCreateModal}
                  disabled={!hasCompany || applicationsLoading}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={17} />
                  Schedule Interview
                </button>
              </div>
            </div>
          </section>
        )}

        {!hasCompany ? (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <BriefcaseBusiness size={26} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No Company Found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              You need an employer company before you can manage interviews.
              Create your company profile to get started.
            </p>
          </section>
        ) : (
          <>
            <section className="mb-7">
              <div className="mb-4">
                <SectionHeading
                  icon={ClipboardList}
                  title="Interview Overview"
                  description="A summary of your recruitment interviews."
                />
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                  <StatItem
                    label="Total Interviews"
                    value={stats.total}
                    Icon={ClipboardList}
                    color="text-blue-700"
                    iconBackground="bg-blue-50"
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                  <StatItem
                    label="Upcoming"
                    value={stats.upcoming}
                    Icon={CalendarClock}
                    color="text-amber-600"
                    iconBackground="bg-amber-50"
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                  <StatItem
                    label="Completed"
                    value={stats.completed}
                    Icon={CheckCircle2}
                    color="text-emerald-600"
                    iconBackground="bg-emerald-50"
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                  <StatItem
                    label="Cancelled"
                    value={stats.cancelled}
                    Icon={XCircle}
                    color="text-red-600"
                    iconBackground="bg-red-50"
                  />
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:p-7">
                <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                  <SectionHeading
                    icon={CalendarDays}
                    title="Interview Schedule"
                    description={`${filteredInterviews.length} interview${filteredInterviews.length === 1 ? '' : 's'} in this view`}
                  />

                  <div className="relative w-full xl:max-w-sm">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="search"
                      value={search}
                      onChange={event => setSearch(event.target.value)}
                      placeholder="Search candidate, email, or job..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {[
                    { value: 'ALL', label: 'All Interviews' },
                    { value: 'UPCOMING', label: 'Upcoming' },
                    { value: 'COMPLETED', label: 'Completed' },
                    { value: 'CANCELLED', label: 'Cancelled' },
                  ].map(filter => (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setActiveFilter(filter.value)}
                      className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                        activeFilter === filter.value
                          ? 'bg-blue-700 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInterviews.length === 0 ? (
                <div className="px-5 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <CalendarDays size={25} />
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    No Interviews Found
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    {search || activeFilter !== 'ALL'
                      ? 'Try changing your search or selected filter.'
                      : 'Your interview schedule is empty. Schedule a meeting with a shortlisted candidate to get started.'}
                  </p>

                  {!search && activeFilter === 'ALL' && (
                    <button
                      type="button"
                      onClick={openCreateModal}
                      disabled={
                        applications.length === 0 || applicationsLoading
                      }
                      className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Plus size={17} />
                      Schedule Interview
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  {groupedInterviews.map(group => (
                    <section key={group.key}>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                            <CalendarDays size={18} />
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-slate-900">
                              {group.label}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500">
                              Scheduled interviews
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                          {group.interviews.length}{' '}
                          {group.interviews.length === 1
                            ? 'Interview'
                            : 'Interviews'}
                        </span>
                      </div>

                      <div>
                        {group.interviews.map(interview => (
                          <InterviewRow
                            key={interview.id}
                            interview={interview}
                            onEdit={openEditModal}
                            onCancel={handleCancel}
                            onComplete={handleComplete}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </section>

            <CandidateNotifications />
          </>
        )}

        <footer className="mt-10 border-t border-slate-200 pt-6 pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-700">
                HireHub Employer Workspace
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Your recruitment process, organized in one place.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <BriefcaseBusiness size={14} />
              </span>
              <span>Manage interviews and candidate evaluations</span>
            </div>
          </div>
        </footer>

        <InterviewModal
          open={modalOpen}
          onClose={() => {
            setModalOpen(false)
            setEditingInterview(null)
          }}
          onSubmit={editingInterview ? handleUpdate : handleCreate}
          applications={applications}
          initialData={editingInterview}
          submitting={submitting}
        />
      </div>
    </div>
  )
}