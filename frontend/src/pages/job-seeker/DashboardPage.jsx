
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  FileText,
  Bookmark,
  CalendarDays,
  ArrowRight,
  Clock,
  TrendingUp,
  Search,
  Bell,
} from 'lucide-react'

import applicationService from '../../services/applicationService'
import jobService from '../../services/jobService'

const stats = [
  {
    label: 'Applications Sent',
    change: 'Across all jobs',
    Icon: FileText,
    color: 'bg-blue-50 text-blue-700',
  },
  {
    label: 'Interviews',
    change: 'Upcoming and completed',
    Icon: CalendarDays,
    color: 'bg-purple-50 text-purple-700',
  },
  {
    label: 'Saved Jobs',
    change: 'Jobs you bookmarked',
    Icon: Bookmark,
    color: 'bg-amber-50 text-amber-700',
  },
  {
    label: 'Profile Views',
    change: 'Your recent visibility',
    Icon: TrendingUp,
    color: 'bg-green-50 text-green-700',
  },
]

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
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return `Applied ${parsedDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`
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

function DashboardPage() {
  const [applications, setApplications] = useState([])
  const [savedJobs, setSavedJobs] = useState([])
  const [loadingApplications, setLoadingApplications] = useState(true)
  const [loadingSavedJobs, setLoadingSavedJobs] = useState(true)

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const response = await applicationService.getMyApplications()
        setApplications(getList(response))
      } catch (error) {
        console.error('Failed to load dashboard applications:', error)
      } finally {
        setLoadingApplications(false)
      }
    }

    const loadSavedJobs = async () => {
      try {
        const response = await jobService.getSavedJobs()
        setSavedJobs(getList(response))
      } catch (error) {
        console.error('Failed to load dashboard saved jobs:', error)
      } finally {
        setLoadingSavedJobs(false)
      }
    }

    loadApplications()
    loadSavedJobs()
  }, [])

  const interviewCount = applications.filter((application) =>
    ['INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED'].includes(
      application.status
    )
  ).length

  const recentApplications = applications.slice(0, 3)

  const statValues = [
    applications.length,
    interviewCount,
    savedJobs.length,
    '—',
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Welcome header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Job Seeker Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome back!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's an overview of your job search activity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-500 transition hover:bg-slate-100"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Search size={18} />
              Find Jobs
            </Link>
          </div>
        </div>

        {/* Profile completion */}
        <div className="mb-8 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Complete your profile
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                A complete profile helps employers discover your talent.
              </p>
            </div>

            <Link
              to="/job-seeker/profile"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Update Profile
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Profile completion</span>
              <span className="text-blue-700">65%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-blue-100">
              <div className="h-full w-[65%] rounded-full bg-blue-700" />
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, change, Icon, color }, index) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${color}`}>
                  <Icon size={22} />
                </div>

                <span className="text-xs text-slate-400">
                  Overview
                </span>
              </div>

              <h3 className="mt-5 text-3xl font-bold text-slate-900">
                {(index === 0 && loadingApplications) ||
                (index === 2 && loadingSavedJobs)
                  ? '...'
                  : statValues[index]}
              </h3>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {label}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {change}
              </p>
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Applications */}
          <section className="lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Applications
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Track the progress of your applications.
                </p>
              </div>

              <Link
                to="/job-seeker/applications"
                className="text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                View All
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {loadingApplications ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Loading applications...
                </div>
              ) : recentApplications.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <FileText
                    size={32}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-4 font-semibold text-slate-800">
                    No applications yet
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Your submitted job applications will appear here.
                  </p>

                  <Link
                    to="/jobs"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Find Jobs
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                recentApplications.map((application, index) => (
                  <div
                    key={application.id}
                    className={`p-5 ${
                      index !== recentApplications.length - 1
                        ? 'border-b border-slate-100'
                        : ''
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {application.job_title || 'Job opportunity'}
                        </h3>

                        <p className="mt-1 text-sm text-slate-600">
                          {application.company_name || 'Company'}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {formatDate(application.applied_at)}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(application.status)}`}
                      >
                        {formatLabel(application.status)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">
                Quick Actions
              </h2>

              <div className="mt-5 space-y-3">
                <Link
                  to="/jobs"
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  Browse Jobs
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/job-seeker/profile"
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  Edit Profile
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/job-seeker/applications"
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  My Applications
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/job-seeker/saved-jobs"
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  Saved Jobs
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900 p-6 text-white">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
                <BriefcaseBusiness size={22} />
              </div>

              <h2 className="mt-5 text-lg font-bold">
                Your next opportunity awaits
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-300">
                Explore new opportunities and find a role that
                matches your skills and ambitions.
              </p>

              <Link
                to="/jobs"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
              >
                Explore Jobs
                <ArrowRight size={17} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage