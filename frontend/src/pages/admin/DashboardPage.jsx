import { useCallback, useEffect, useMemo, useState } from 'react'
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
  BarChart3,
  PieChart,
  RefreshCw,
} from 'lucide-react'
import companyService from '../../services/companyService'
import jobService from '../../services/jobService'

const recentActivity = [
  {
    id: 1,
    category: 'Companies',
    title: 'New company registration',
    description: 'A company submitted verification.',
    time: 'Recently',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 2,
    category: 'Jobs',
    title: 'New job submitted',
    description: 'A company submitted a job for approval.',
    time: 'Recently',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    id: 3,
    category: 'Users',
    title: 'New user registered',
    description: 'A new job seeker joined HireHub.',
    time: 'Recently',
    color: 'bg-green-100 text-green-700',
  },
]

const platformGrowthSeries = [
  { month: 'Jul', users: 1420, applications: 3850 },
  { month: 'Aug', users: 1580, applications: 4320 },
  { month: 'Sep', users: 1690, applications: 4710 },
  { month: 'Oct', users: 1860, applications: 5290 },
  { month: 'Nov', users: 2040, applications: 5840 },
  { month: 'Dec', users: 2190, applications: 6320 },
  { month: 'Jan', users: 2310, applications: 6780 },
  { month: 'Feb', users: 2450, applications: 7190 },
  { month: 'Mar', users: 2560, applications: 7540 },
  { month: 'Apr', users: 2675, applications: 7890 },
  { month: 'May', users: 2760, applications: 8160 },
  { month: 'Jun', users: 2840, applications: 8429 },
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
  return (
    [company?.city, company?.region, company?.country]
      .filter(Boolean)
      .join(', ') || 'Location not provided'
  )
}

function getJobCompany(job) {
  if (typeof job.company === 'object' && job.company !== null) {
    return job.company.name || 'Company not provided'
  }

  return job.company_name || 'Company not provided'
}

function getJobLocation(job) {
  return (
    [job.city, job.region, job.country].filter(Boolean).join(', ') ||
    'Location not provided'
  )
}

function getInitials(name) {
  return (
    name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'CO'
  )
}

function PlatformGrowthChart({ data, metric }) {
  const [hoveredIndex, setHoveredIndex] = useState(data.length - 1)

  const width = 720
  const height = 240
  const padding = { top: 24, right: 20, bottom: 34, left: 48 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const maxValue = metric === 'users' ? 3200 : 9000
  const ticks =
    metric === 'users'
      ? [0, 800, 1600, 2400, 3200]
      : [0, 2250, 4500, 6750, 9000]

  const strokeColor = metric === 'users' ? '#2563eb' : '#7c3aed'
  const gradientId = metric === 'users' ? 'adminUsersArea' : 'adminAppsArea'

  const points = data.map((item, index) => {
    const val = item[metric]
    return {
      x:
        data.length > 1
          ? padding.left + (index / (data.length - 1)) * chartWidth
          : padding.left + chartWidth / 2,
      y: padding.top + chartHeight - (val / maxValue) * chartHeight,
      value: val,
      month: item.month,
    }
  })

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${
    padding.top + chartHeight
  } L ${points[0].x} ${padding.top + chartHeight} Z`

  const safeIndex = Math.min(hoveredIndex, points.length - 1)
  const activePoint = points[safeIndex] || points[points.length - 1]

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <span
            className={`h-3 w-3 rounded-full ${
              metric === 'users' ? 'bg-blue-600' : 'bg-violet-600'
            }`}
          />
          <span className="font-medium">
            {metric === 'users'
              ? 'Cumulative registered users'
              : 'Cumulative platform applications'}
          </span>
        </div>

        {activePoint && (
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums ${
              metric === 'users'
                ? 'bg-blue-50 text-blue-700'
                : 'bg-violet-50 text-violet-700'
            }`}
          >
            {activePoint.month}: {activePoint.value.toLocaleString()}
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Platform growth trend chart"
        >
          <defs>
            <linearGradient id="adminUsersArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="adminAppsArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {ticks.map((value) => {
            const y = padding.top + chartHeight - (value / maxValue) * chartHeight
            return (
              <g key={value}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 5"
                />
                <text
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#94a3b8"
                >
                  {value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
                </text>
              </g>
            )
          })}

          {activePoint && (
            <line
              x1={activePoint.x}
              y1={padding.top}
              x2={activePoint.x}
              y2={padding.top + chartHeight}
              stroke={metric === 'users' ? '#bfdbfe' : '#ddd6fe'}
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          )}

          <path d={areaPath} fill={`url(#${gradientId})`} />

          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((point, index) => {
            const isHovered = index === safeIndex
            return (
              <g
                key={point.month}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onClick={() => setHoveredIndex(index)}
              >
                <circle cx={point.x} cy={point.y} r="18" fill="transparent" />
                {isHovered && (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="9"
                    fill={strokeColor}
                    fillOpacity="0.16"
                  />
                )}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isHovered ? '6' : '4.5'}
                  fill={isHovered ? strokeColor : '#ffffff'}
                  stroke={strokeColor}
                  strokeWidth="2.5"
                />
                <text
                  x={point.x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isHovered ? '700' : '500'}
                  fill={isHovered ? strokeColor : '#94a3b8'}
                >
                  {point.month}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

function ModerationBreakdownChart({
  totalCompanies,
  pendingCompaniesCount,
  totalJobs,
  publishedJobsCount,
  pendingJobsCount,
  loading,
}) {
  const verifiedCompaniesCount = Math.max(
    0,
    totalCompanies - pendingCompaniesCount
  )

  const bars = [
    {
      label: 'Verified Companies',
      value: loading ? 0 : verifiedCompaniesCount,
      total: Math.max(1, totalCompanies),
      color: 'bg-blue-600',
    },
    {
      label: 'Companies Awaiting Review',
      value: loading ? 0 : pendingCompaniesCount,
      total: Math.max(1, totalCompanies),
      color: 'bg-amber-500',
    },
    {
      label: 'Published Jobs',
      value: loading ? 0 : publishedJobsCount,
      total: Math.max(1, totalJobs),
      color: 'bg-emerald-500',
    },
    {
      label: 'Jobs Awaiting Approval',
      value: loading ? 0 : pendingJobsCount,
      total: Math.max(1, totalJobs),
      color: 'bg-violet-500',
    },
  ]

  return (
    <div className="space-y-5">
      {bars.map((bar) => {
        const pct = Math.min(100, Math.round((bar.value / bar.total) * 100))
        return (
          <div key={bar.label}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-700">
                {bar.label}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400">
                  {loading ? '...' : `${pct}%`}
                </span>
                <span className="text-sm font-bold tabular-nums text-slate-900">
                  {loading ? '...' : bar.value.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${bar.color} transition-all duration-700`}
                style={{ width: `${loading ? 0 : pct}%` }}
              />
            </div>
          </div>
        )
      })}

      <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
        <div>
          <p className="text-xs text-slate-500">Total Companies</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
            {loading ? '...' : totalCompanies.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Total Job Listings</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
            {loading ? '...' : totalJobs.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}

function DashboardPage() {
  const [companySearch, setCompanySearch] = useState('')
  const [growthMetric, setGrowthMetric] = useState('users')
  const [timeframe, setTimeframe] = useState('12M')
  const [activityFilter, setActivityFilter] = useState('All')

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

  const publishedJobs = jobs.filter((job) => job.status === 'PUBLISHED')

  const chartData = useMemo(
    () =>
      timeframe === '6M'
        ? platformGrowthSeries.slice(-6)
        : platformGrowthSeries,
    [timeframe],
  )

  const filteredActivity = useMemo(() => {
    if (activityFilter === 'All') return recentActivity
    return recentActivity.filter((item) => item.category === activityFilter)
  }, [activityFilter])

  const statistics = [
    {
      label: 'Total Users',
      value: '2,840',
      change: '+12.5%',
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
      accent: 'from-blue-500 to-blue-600',
      to: '/admin/users',
    },
    {
      label: 'Registered Companies',
      value: companiesLoading ? '...' : companies.length.toLocaleString(),
      change: null,
      icon: Building2,
      color: 'bg-purple-50 text-purple-700',
      accent: 'from-purple-500 to-purple-600',
      to: '/admin/companies',
    },
    {
      label: 'Published Jobs',
      value: jobsLoading ? '...' : publishedJobs.length.toLocaleString(),
      change: null,
      icon: BriefcaseBusiness,
      color: 'bg-green-50 text-green-700',
      accent: 'from-green-500 to-green-600',
      to: '/admin/jobs',
    },
    {
      label: 'Total Applications',
      value: '8,429',
      change: '+18.7%',
      icon: FileCheck,
      color: 'bg-amber-50 text-amber-700',
      accent: 'from-amber-400 to-amber-500',
      to: '/admin/jobs',
    },
  ]

  const isAnyLoading = companiesLoading || jobsLoading

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
              <ShieldCheck size={15} />
              Platform Administration
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor and manage the HireHub recruitment platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                loadCompanies()
                loadJobs()
              }}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <RefreshCw
                size={16}
                className={isAnyLoading ? 'animate-spin text-blue-700' : ''}
              />
              Refresh Data
            </button>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
                <ShieldCheck size={20} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Platform Admin
                </p>

                <p className="text-xs text-slate-400">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.label}
                to={item.to}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
                />

                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  {item.change ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                      <TrendingUp size={14} />
                      {item.change}
                    </span>
                  ) : (
                    <ArrowUpRight
                      size={18}
                      className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-700"
                    />
                  )}
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <h2 className="mt-1 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                  {item.value}
                </h2>
              </Link>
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
              to: '/admin/companies',
            },
            {
              label: 'Jobs Awaiting Approval',
              value: jobsLoading
                ? '...'
                : pendingJobs.length.toLocaleString(),
              icon: BriefcaseBusiness,
              color: 'text-blue-700 bg-blue-50',
              to: '/admin/jobs',
            },
            {
              label: 'Open Support Requests',
              value: '7',
              icon: Activity,
              color: 'text-purple-700 bg-purple-50',
              to: '/admin/support',
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.label}
                to={item.to}
                className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.label}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold tabular-nums text-slate-900 group-hover:text-blue-700">
                    {item.value}
                  </h3>
                </div>

                <div
                  className={`flex h-13 w-13 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={23} />
                </div>
              </Link>
            )
          })}
        </div>

        {/* Graphical Analytics Section */}
        <section className="mb-8 grid gap-6 xl:grid-cols-3">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs xl:col-span-2">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <BarChart3 size={21} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Platform Growth Overview
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Interactive monthly trajectory across HireHub
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                  {[
                    { key: 'users', label: 'Users' },
                    { key: 'applications', label: 'Applications' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setGrowthMetric(item.key)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                        growthMetric === item.key
                          ? 'bg-white text-blue-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                  {['6M', '12M'].map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setTimeframe(period)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                        timeframe === period
                          ? 'bg-white text-blue-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {period === '6M' ? '6 Months' : '12 Months'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-5 flex items-end gap-3">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                {growthMetric === 'users' ? '2,840' : '8,429'}
              </span>
              <span className="mb-1 inline-flex items-center gap-1 text-xs font-bold text-green-700">
                <TrendingUp size={14} />
                {growthMetric === 'users'
                  ? '+12.5% this period'
                  : '+18.7% this period'}
              </span>
            </div>

            <PlatformGrowthChart data={chartData} metric={growthMetric} />
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                <PieChart size={21} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Moderation &amp; Listings Mix
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Live ratio of approved vs pending items
                </p>
              </div>
            </div>

            <ModerationBreakdownChart
              totalCompanies={companies.length}
              pendingCompaniesCount={pendingCompanies.length}
              totalJobs={jobs.length}
              publishedJobsCount={publishedJobs.length}
              pendingJobsCount={pendingJobs.length}
              loading={isAnyLoading}
            />
          </article>
        </section>

        {/* Main dashboard columns */}
        <div className="grid gap-8 xl:grid-cols-2">
          {/* Company verification */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Company Verification
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Review recently registered companies.
                </p>
              </div>

              <span className="w-fit rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-600/20">
                {companiesLoading
                  ? 'Loading...'
                  : `${pendingCompanies.length} Pending`}
              </span>
            </div>

            <div className="border-b border-slate-100 p-5">
              <div className="relative">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={companySearch}
                  onChange={(event) => setCompanySearch(event.target.value)}
                  placeholder="Search companies..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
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
                  <p className="text-sm text-red-600">{companyError}</p>

                  <button
                    type="button"
                    onClick={loadCompanies}
                    className="mt-3 rounded-lg px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredCompanies.length > 0 ? (
                filteredCompanies.map((company) => (
                  <div
                    key={company.id}
                    className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-700">
                        {getInitials(company.name)}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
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
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Eye size={16} />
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
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 hover:text-blue-800"
              >
                View All Companies
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </section>

          {/* Job approval */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Job Approval Queue
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Review jobs before publication.
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700 ring-1 ring-blue-600/20">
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
                  <p className="text-sm text-red-600">{jobError}</p>

                  <button
                    type="button"
                    onClick={loadJobs}
                    className="mt-3 rounded-lg px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                  >
                    Try again
                  </button>
                </div>
              ) : pendingJobs.length > 0 ? (
                pendingJobs.slice(0, 3).map((job) => (
                  <div
                    key={job.id}
                    className="p-5 transition-colors hover:bg-slate-50/70"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-xs font-medium text-slate-600">
                          {getJobCompany(job)}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {getJobLocation(job)} · Submitted{' '}
                          {formatDate(job.created_at)}
                        </p>
                      </div>

                      <Link
                        to="/admin/jobs"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={16} />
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
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 hover:text-blue-800"
              >
                View All Job Submissions
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </section>
        </div>

        {/* Recent activity */}
        <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Activity size={20} className="text-blue-700" />

                <h2 className="text-base font-bold text-slate-900">
                  Recent Platform Activity
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-400">
                Latest events across the HireHub platform.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Companies', 'Jobs', 'Users'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActivityFilter(cat)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    activityFilter === cat
                      ? 'bg-blue-700 text-white shadow-2xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-5 transition-colors hover:bg-slate-50/70"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${activity.color}`}
                >
                  <Clock size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-800">
                    {activity.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {activity.description}
                  </p>
                </div>

                <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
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