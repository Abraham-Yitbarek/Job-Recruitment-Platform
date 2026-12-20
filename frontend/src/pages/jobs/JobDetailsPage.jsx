
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  CalendarDays,
  Banknote,
  Bookmark,
  Share2,
  CheckCircle2,
  GraduationCap,
  FileText,
  Send,
  X,
} from 'lucide-react'

import jobService from '../../services/jobService'
import resumeService from '../../services/resumeService'
import applicationService from '../../services/applicationService'

const getCurrentUserRole = () => {
  try {
    const user = JSON.parse(localStorage.getItem('hirehub_user') || '{}')

    if (user.is_staff || user.is_superuser) return 'ADMIN'

    return (user.user_type || user.role || '').toUpperCase()
  } catch {
    return ''
  }
}

const getList = (response) => {
  if (Array.isArray(response)) return response
  return response?.results || []
}

const getErrorMessage = (err, fallback) => {
  const data = err.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.non_field_errors?.length) return data.non_field_errors[0]

  if (data && typeof data === 'object') {
    const firstError = Object.values(data).flat(Infinity)[0]

    if (typeof firstError === 'string') return firstError
  }

  return fallback
}

const formatLabel = (value) => {
  if (!value) return 'Not specified'

  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const formatDate = (date) => {
  if (!date) return 'Not specified'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not specified'
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const formatPostedDate = (date) => {
  if (!date) return 'Recently posted'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Recently posted'
  }

  const days = Math.floor(
    (Date.now() - parsedDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (days <= 0) return 'Today'
  if (days === 1) return '1 day ago'
  if (days < 30) return `${days} days ago`

  const months = Math.floor(days / 30)

  if (months === 1) return '1 month ago'
  if (months < 12) return `${months} months ago`

  const years = Math.floor(months / 12)

  return years === 1 ? '1 year ago' : `${years} years ago`
}

const formatSalary = (job) => {
  if (!job.show_salary) return 'Salary not disclosed'

  if (job.salary_min == null && job.salary_max == null) {
    return 'Negotiable'
  }

  const currency = job.salary_currency || 'ETB'

  const formatAmount = (amount) =>
    Number(amount).toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })

  let salary

  if (job.salary_min != null && job.salary_max != null) {
    salary = `${formatAmount(job.salary_min)} - ${formatAmount(job.salary_max)}`
  } else if (job.salary_min != null) {
    salary = `From ${formatAmount(job.salary_min)}`
  } else {
    salary = `Up to ${formatAmount(job.salary_max)}`
  }

  const period = job.salary_period
    ? ` / ${formatLabel(job.salary_period)}`
    : ''

  return `${currency} ${salary}${period}`
}

const getLocation = (job) => {
  if (job.location_type === 'REMOTE') {
    return job.country ? `Remote · ${job.country}` : 'Remote'
  }

  return [job.city, job.region, job.country]
    .filter(Boolean)
    .join(', ') || 'Location not specified'
}

const getExperience = (job) => {
  const minimum = job.min_experience_years
  const maximum = job.max_experience_years

  if (minimum === 0 && maximum == null) {
    return 'Entry level / Not specified'
  }

  if (maximum == null) {
    return `${minimum}+ years`
  }

  if (minimum === maximum) {
    return `${minimum} years`
  }

  return `${minimum}–${maximum} years`
}

const formatTextList = (value) => {
  if (!value) return []

  return value
    .split(/\r?\n/)
    .map((item) => item.replace(/^[\s•\-*]+/, '').trim())
    .filter(Boolean)
}

function JobDetailsPage() {
  const { id } = useParams()

  const userRole = getCurrentUserRole()
  const isAuthenticated = Boolean(localStorage.getItem('access_token'))
  const canApply = ['JOB_SEEKER', 'BOTH'].includes(userRole)
  const isEmployer = userRole === 'EMPLOYER'

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [savedJobId, setSavedJobId] = useState(null)
  const [saving, setSaving] = useState(false)

  const [resumes, setResumes] = useState([])
  const [selectedResume, setSelectedResume] = useState('')
  const [coverLetter, setCoverLetter] = useState('')
  const [showApplicationForm, setShowApplicationForm] = useState(false)
  const [application, setApplication] = useState(null)
  const [loadingApplicationData, setLoadingApplicationData] = useState(false)
  const [submittingApplication, setSubmittingApplication] = useState(false)
  const [applicationError, setApplicationError] = useState('')
  const [applicationSuccess, setApplicationSuccess] = useState('')

  useEffect(() => {
    loadJob()
  }, [id])

  const loadJob = async () => {
    setLoading(true)
    setError('')
    setJob(null)
    setSavedJobId(null)
    setApplication(null)
    setResumes([])
    setSelectedResume('')
    setShowApplicationForm(false)
    setApplicationError('')
    setApplicationSuccess('')

    try {
      const jobData = await jobService.getJob(id)
      setJob(jobData)

      // Only job seekers should load application and saved-job data.
      if (isAuthenticated && canApply) {
        setLoadingApplicationData(true)

        const results = await Promise.allSettled([
          jobService.getSavedJobs(),
          resumeService.getResumes(),
          applicationService.getMyApplications(),
        ])

        // Saved jobs
        if (results[0].status === 'fulfilled') {
          const savedList = getList(results[0].value)

          const saved = savedList.find(
            (item) => String(item.job) === String(jobData.id)
          )

          if (saved) {
            setSavedJobId(saved.id)
          }
        }

        // Uploaded resumes
        if (results[1].status === 'fulfilled') {
          const resumeList = getList(results[1].value)
          setResumes(resumeList)

          const defaultResume = resumeList.find(
            (resume) => resume.is_default
          )

          if (defaultResume) {
            setSelectedResume(String(defaultResume.id))
          } else if (resumeList.length > 0) {
            setSelectedResume(String(resumeList[0].id))
          }
        }

        // Existing application
        if (results[2].status === 'fulfilled') {
          const applicationList = getList(results[2].value)

          const existingApplication = applicationList.find(
            (item) => String(item.job) === String(jobData.id)
          )

          if (existingApplication) {
            setApplication(existingApplication)
          }
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to load this job. It may have been removed or is no longer available.'
      )
    } finally {
      setLoading(false)
      setLoadingApplicationData(false)
    }
  }

  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      window.alert('Please log in to save this job.')
      return
    }

    if (!canApply) return
    if (saving || !job) return

    setSaving(true)
    setError('')

    try {
      if (savedJobId) {
        await jobService.removeSavedJob(savedJobId)
        setSavedJobId(null)
      } else {
        const saved = await jobService.saveJob(job.id)
        setSavedJobId(saved.id)
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to update your saved jobs. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        window.alert('Job link copied.')
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        window.alert('Unable to share this job.')
      }
    }
  }

  const handleOpenApplication = () => {
    if (!isAuthenticated) {
      window.alert('Please log in to apply for this job.')
      return
    }

    if (!canApply) return
    if (application) return

    setApplicationError('')
    setApplicationSuccess('')
    setShowApplicationForm(true)
  }

  const handleSubmitApplication = async (event) => {
    event.preventDefault()

    if (!canApply) return

    if (!selectedResume) {
      setApplicationError('Please select a resume before applying.')
      return
    }

    if (submittingApplication) return

    setSubmittingApplication(true)
    setApplicationError('')
    setApplicationSuccess('')

    try {
      const submittedApplication = await applicationService.applyForJob({
        job: job.id,
        resume: selectedResume,
        cover_letter: coverLetter.trim(),
      })

      setApplication(submittedApplication)
      setShowApplicationForm(false)
      setCoverLetter('')

      setApplicationSuccess(
        'Your application has been submitted successfully!'
      )
    } catch (err) {
      setApplicationError(
        getErrorMessage(
          err,
          'Unable to submit your application. Please try again.'
        )
      )
    } finally {
      setSubmittingApplication(false)
    }
  }

  const handleCloseApplicationForm = () => {
    if (submittingApplication) return

    setShowApplicationForm(false)
    setApplicationError('')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-24">
        <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />

          <p className="mt-4 text-sm text-slate-500">
            Loading job details...
          </p>
        </div>
      </div>
    )
  }

  if (error && !job) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <BriefcaseBusiness
              size={40}
              className="mx-auto text-slate-300"
            />

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Unable to load job
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={loadJob}
              className="mt-6 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const responsibilities = formatTextList(job.responsibilities)
  const requirements = formatTextList(job.requirements)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1fr_340px]">
        <main>
          {/* Job header */}
          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
              <div className="flex gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Building2 size={30} />
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    {job.category_name || 'Job opportunity'}
                  </span>

                  <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                    {job.title}
                  </h1>

                  <p className="mt-2 font-medium text-slate-600">
                    {job.company_name || 'Company'}
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                Open position
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-4 border-t border-slate-100 pt-6 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <MapPin size={17} />
                {getLocation(job)}
              </span>

              <span className="flex items-center gap-2">
                <BriefcaseBusiness size={17} />
                {formatLabel(job.employment_type)}
              </span>

              <span className="flex items-center gap-2">
                <Clock size={17} />
                {formatLabel(job.location_type)}
              </span>

              <span className="flex items-center gap-2">
                <GraduationCap size={17} />
                {getExperience(job)}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              {/* Job-seeker actions */}
              {canApply && (
                <>
                  <button
                    type="button"
                    onClick={handleOpenApplication}
                    disabled={!!application || loadingApplicationData}
                    className={`flex-1 rounded-xl px-7 py-3.5 font-semibold transition sm:flex-none ${
                      application
                        ? 'cursor-not-allowed bg-emerald-50 text-emerald-700'
                        : 'bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60'
                    }`}
                  >
                    {application ? 'Already applied' : 'Apply for this job'}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveJob}
                    disabled={saving || loadingApplicationData}
                    aria-label={savedJobId ? 'Remove saved job' : 'Save job'}
                    title={savedJobId ? 'Remove saved job' : 'Save job'}
                    className={`rounded-xl border p-3.5 transition disabled:opacity-50 ${
                      savedJobId
                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-blue-200 hover:text-blue-700'
                    }`}
                  >
                    <Bookmark
                      size={20}
                      fill={savedJobId ? 'currentColor' : 'none'}
                    />
                  </button>
                </>
              )}

              {/* Employer action */}
              {isEmployer && (
                <Link
                  to="/employer/jobs"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-800 sm:flex-none"
                >
                  <BriefcaseBusiness size={18} />
                  Manage My Jobs
                </Link>
              )}

              <button
                type="button"
                aria-label="Share job"
                onClick={handleShare}
                className="rounded-xl border border-slate-200 p-3.5 text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
              >
                <Share2 size={20} />
              </button>
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {applicationSuccess && canApply && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />

                <p className="text-sm font-medium text-emerald-700">
                  {applicationSuccess}
                </p>
              </div>
            )}

            {application && canApply && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 size={19} />

                  <p className="text-sm font-semibold">
                    You have applied for this position.
                  </p>
                </div>

                <p className="mt-2 text-sm text-emerald-700">
                  Application status:{' '}
                  <span className="font-semibold">
                    {formatLabel(application.status)}
                  </span>
                </p>

                <p className="mt-1 text-xs text-emerald-600">
                  Submitted on {formatDate(application.applied_at)}
                </p>
              </div>
            )}
          </section>

          {/* Application form - job seekers only */}
          {canApply && showApplicationForm && (
            <section
              className="mt-6 rounded-2xl border border-blue-200 bg-white p-7"
              id="application-form"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Apply for this position
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Select your CV and provide an optional cover letter.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseApplicationForm}
                  disabled={submittingApplication}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                  aria-label="Close application form"
                >
                  <X size={21} />
                </button>
              </div>

              <form
                onSubmit={handleSubmitApplication}
                className="mt-7 space-y-6"
              >
                <div>
                  <label
                    htmlFor="application-resume"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Select your CV <span className="text-red-500">*</span>
                  </label>

                  {resumes.length > 0 ? (
                    <>
                      <select
                        id="application-resume"
                        value={selectedResume}
                        onChange={(event) =>
                          setSelectedResume(event.target.value)
                        }
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Choose a resume</option>

                        {resumes.map((resume) => (
                          <option key={resume.id} value={resume.id}>
                            {resume.title || resume.original_filename}
                            {resume.is_default ? ' (Default)' : ''}
                          </option>
                        ))}
                      </select>

                      <p className="mt-2 text-xs text-slate-400">
                        The selected CV will be attached to your application.
                      </p>
                    </>
                  ) : (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-sm text-amber-800">
                        You haven't uploaded a CV yet. Upload one before applying.
                      </p>

                      <Link
                        to="/job-seeker/resumes"
                        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
                      >
                        <FileText size={17} />
                        Manage my resumes
                      </Link>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="application-cover-letter"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Cover letter <span className="font-normal text-slate-400">(Optional)</span>
                  </label>

                  <textarea
                    id="application-cover-letter"
                    rows={7}
                    value={coverLetter}
                    onChange={(event) => setCoverLetter(event.target.value)}
                    placeholder="Introduce yourself and explain why you are a good fit for this position..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-7 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {applicationError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="text-sm text-red-700">
                      {applicationError}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={
                      submittingApplication ||
                      resumes.length === 0 ||
                      !selectedResume
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={17} />

                    {submittingApplication
                      ? 'Submitting...'
                      : 'Submit application'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCloseApplicationForm}
                    disabled={submittingApplication}
                    className="rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Job description */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="text-xl font-bold text-slate-900">
              Job Description
            </h2>

            <p className="mt-5 whitespace-pre-line leading-8 text-slate-600">
              {job.description || 'No job description provided.'}
            </p>

            {responsibilities.length > 0 && (
              <div className="mt-9">
                <h3 className="text-lg font-bold text-slate-900">
                  Key Responsibilities
                </h3>

                <ul className="mt-5 space-y-4">
                  {responsibilities.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                    >
                      <CheckCircle2
                        size={19}
                        className="mt-1 shrink-0 text-emerald-600"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {requirements.length > 0 && (
              <div className="mt-9">
                <h3 className="text-lg font-bold text-slate-900">
                  Requirements and Qualifications
                </h3>

                <ul className="mt-5 space-y-4">
                  {requirements.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                    >
                      <CheckCircle2
                        size={19}
                        className="mt-1 shrink-0 text-emerald-600"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Job skills */}
          {job.job_skills?.length > 0 && (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="text-xl font-bold text-slate-900">
                Required and Preferred Skills
              </h2>

              <div className="mt-5 flex flex-wrap gap-3">
                {job.job_skills.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-700"
                  >
                    {item.skill_name || 'Skill'}

                    <span className="ml-2 text-xs text-slate-400">
                      {item.is_required ? 'Required' : 'Preferred'}
                    </span>
                  </span>
                ))}
              </div>
            </section>
          )}
        </main>

        {/* Sidebar */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Job Overview
            </h2>

            <div className="mt-6 space-y-6">
              <div className="flex items-start gap-3">
                <Banknote className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Salary</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatSalary(job)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <BriefcaseBusiness className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Employment type</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatLabel(job.employment_type)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <GraduationCap className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Experience level</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatLabel(job.experience_level)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">
                    Application deadline
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(job.application_deadline)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Date posted</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatPostedDate(job.published_at || job.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Location</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {getLocation(job)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Building2 size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  {job.company_name || 'Employer'}
                </h3>

                <p className="text-xs text-slate-500">
                  Employer
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              This job opportunity is provided by {job.company_name || 'the employer'}.
            </p>
          </section>

          <p className="text-center text-xs text-slate-400">
            Job reference: {job.id}
          </p>
        </aside>
      </div>
    </div>
  )
}

export default JobDetailsPage