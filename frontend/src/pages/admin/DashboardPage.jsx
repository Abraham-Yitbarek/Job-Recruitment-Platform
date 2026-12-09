
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Building2,
  BriefcaseBusiness,
  FileCheck,
  TrendingUp,
  Clock,
  Eye,
  Search,
  ShieldCheck,
  ArrowUpRight,
  Activity,
} from 'lucide-react'
import companyService from '../../services/companyService'
import jobService from '../../services/jobService'

const recentActivity = [
  {
    id: 1,
    title: 'New company registration',
    description: 'A company submitted verification.',
    time: 'Recently',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 2,
    title: 'New job submitted',
    description: 'A company submitted a job for approval.',
    time: 'Recently',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    id: 3,
    title: 'New user registered',
    description: 'A new job seeker joined HireHub.',
    time: 'Recently',
    color: 'bg-green-100 text-green-700',
  },
]

function getErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.message) return data.message

  return 'Unable to load dashboard data. Please try again.'
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getCompanyLocation(company) {
  return [company?.city, company?.region, company?.country]
    .filter(Boolean)
    .join(', ') || 'Location not provided'
}

function getJobCompany(job) {
  if (typeof job.company === 'object' && job.company !== null) {
    return job.company.name || 'Company not provided'
  }

  return job.company_name || 'Company not provided'
}

function getJobLocation(job) {
  return [job.city, job.region, job.country]
    .filter(Boolean)
    .join(', ') || 'Location not provided'
}

function getInitials(name) {
  return name
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase() || 'CO'
}

function DashboardPage() {
  const [companySearch, setCompanySearch] = useState('')

  const [companies, setCompanies] = useState([])
  const [companiesLoading, setCompaniesLoading] = useState(true)
  const [companyError, setCompanyError] = useState('')

  const [jobs, setJobs] = useState([])
  const [jobsLoading, setJobsLoading] = useState(true)
  const [jobError, setJobError] = useState('')

  const loadCompanies = useCallback(async () => {
    try {
      setCompaniesLoading(true)
      setCompanyError('')

      const response = await companyService.getAdminCompanies()

      const companyList = Array.isArray(response)
        ? response
        : response?.results || []

      setCompanies(companyList)
    } catch (error) {
      setCompanyError(getErrorMessage(error))
    } finally {
      setCompaniesLoading(false)
    }
  }, [])

  const loadJobs = useCallback(async () => {
    try {
      setJobsLoading(true)
      setJobError('')

      const response = await jobService.getAdminJobs()

      const jobList = Array.isArray(response)
        ? response
        : response?.results || []

      setJobs(jobList)
    } catch (error) {
      setJobError(getErrorMessage(error))
    } finally {
      setJobsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCompanies()
    loadJobs()
  }, [loadCompanies, loadJobs])

  const pendingCompanies = companies.filter((company) =>
    ['PENDING', 'UNDER_REVIEW'].includes(company.verification_status),
  )

  const filteredCompanies = pendingCompanies
    .filter((company) =>
      company.name?.toLowerCase().includes(companySearch.toLowerCase()),
    )
    .slice(0, 3)

  const pendingJobs = jobs
    .filter((job) => job.status === 'PENDING_APPROVAL')
    .sort((a, b) => {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0)
    })

  const publishedJobs = jobs.filter(
    (job) => job.status === 'PUBLISHED',
  )

  const statistics = [
    {
      label: 'Total Users',
      value: '2,840',
      change: '+12.5%',
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Registered Companies',
      value: companiesLoading ? '...' : companies.length.toLocaleString(),
      change: null,
      icon: Building2,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Published Jobs',
      value: jobsLoading ? '...' : publishedJobs.length.toLocaleString(),
      change: null,
      icon: BriefcaseBusiness,
      color: 'bg-green-50 text-green-700',
    },
    {
      label: 'Total Applications',
      value: '8,429',
      change: '+18.7%',
      icon: FileCheck,
      color: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              <ShieldCheck size={17} />
              Platform Administration
            </div>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor and manage the HireHub recruitment platform.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white">
              <ShieldCheck size={19} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Platform Admin
              </p>

              <p className="text-xs text-slate-400">
                Administrator
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={21} />
                  </div>

                  {item.change && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-700">
                      <TrendingUp size={14} />
                      {item.change}
                    </span>
                  )}
                </div>

                <p className="mt-5 text-sm text-slate-500">
                  {item.label}
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {item.value}
                </h2>
              </div>
            )
          })}
        </div>

        {/* Pending overview */}
        <div className="mb-8 grid gap-5 md:grid-cols-3">
          {[
            {
              label: 'Companies Awaiting Review',
              value: companiesLoading
                ? '...'
                : pendingCompanies.length.toLocaleString(),
              icon: Building2,
              color: 'text-amber-700 bg-amber-50',
            },
            {
              label: 'Jobs Awaiting Approval',
              value: jobsLoading
                ? '...'
                : pendingJobs.length.toLocaleString(),
              icon: BriefcaseBusiness,
              color: 'text-blue-700 bg-blue-50',
            },
            {
              label: 'Open Support Requests',
              value: '7',
              icon: Activity,
              color: 'text-purple-700 bg-purple-50',
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <p className="text-sm text-slate-500">
                    {item.label}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {item.value}
                  </h3>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Main dashboard columns */}
        <div className="grid gap-8 xl:grid-cols-2">
          {/* Company verification */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-slate-900">
                  Company Verification
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Review recently registered companies.
                </p>
              </div>

              <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                {companiesLoading
                  ? 'Loading...'
                  : `${pendingCompanies.length} Pending`}
              </span>
            </div>

            <div className="border-b border-slate-100 p-5">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-4 top-3 text-slate-400"
                />

                <input
                  type="text"
                  value={companySearch}
                  onChange={(event) => setCompanySearch(event.target.value)}
                  placeholder="Search companies..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {companiesLoading ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  Loading companies...
                </p>
              ) : companyError ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-red-600">
                    {companyError}
                  </p>

                  <button
                    type="button"
                    onClick={loadCompanies}
                    className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredCompanies.length > 0 ? (
                filteredCompanies.map((company) => (
                  <div
                    key={company.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-700">
                        {getInitials(company.name)}
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {company.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {company.industry || 'Industry not provided'}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {getCompanyLocation(company)}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Submitted {formatDate(company.created_at)}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/admin/companies"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                    >
                      <Eye size={15} />
                      Review
                    </Link>
                  </div>
                ))
              ) : (
                <p className="p-8 text-center text-sm text-slate-500">
                  {companySearch
                    ? 'No matching companies found.'
                    : 'There are no companies awaiting review.'}
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 p-5">
              <Link
                to="/admin/companies"
                className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-800"
              >
                View All Companies
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

          {/* Job approval */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Job Approval Queue
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Review jobs before publication.
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                {jobsLoading ? 'Loading...' : `${pendingJobs.length} Pending`}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {jobsLoading ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  Loading jobs...
                </p>
              ) : jobError ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-red-600">
                    {jobError}
                  </p>

                  <button
                    type="button"
                    onClick={loadJobs}
                    className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Try again
                  </button>
                </div>
              ) : pendingJobs.length > 0 ? (
                pendingJobs.slice(0, 3).map((job) => (
                  <div key={job.id} className="p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {getJobCompany(job)}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {getJobLocation(job)} · Submitted{' '}
                          {formatDate(job.created_at)}
                        </p>
                      </div>

                      <Link
                        to="/admin/jobs"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                      >
                        <Eye size={15} />
                        Review
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p className="p-8 text-center text-sm text-slate-500">
                  There are no jobs awaiting approval.
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 p-5">
              <Link
                to="/admin/jobs"
                className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-800"
              >
                View All Job Submissions
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>
        </div>

        {/* Recent activity */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-6">
            <div className="flex items-center gap-2">
              <Activity size={19} className="text-blue-700" />

              <h2 className="font-bold text-slate-900">
                Recent Platform Activity
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-400">
              Latest events across the HireHub platform.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-5"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${activity.color}`}>
                  <Clock size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {activity.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {activity.description}
                  </p>
                </div>

                <span className="shrink-0 text-xs text-slate-400">
                  {activity.time}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage