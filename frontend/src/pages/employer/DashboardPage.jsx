
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  Users,
  FileText,
  CalendarDays,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  TrendingUp,
  Building2,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Sparkles,
  Activity,
  Target,
  UserCheck,
  Eye,
  BarChart3,
  X,
  Mail,
  ExternalLink,
  Check,
  Search,
  SlidersHorizontal,
  CalendarPlus,
} from 'lucide-react'

const stats = [
  {
    label: 'Active Jobs',
    value: '8',
    description: 'Currently published',
    Icon: BriefcaseBusiness,
    iconStyle: 'bg-blue-50 text-blue-700',
    accent: 'from-blue-500 to-blue-600',
    trend: '+12%',
    progress: 76,
    link: '/employer/jobs',
  },
  {
    label: 'Total Applications',
    value: '124',
    description: 'Across all job postings',
    Icon: FileText,
    iconStyle: 'bg-violet-50 text-violet-700',
    accent: 'from-violet-500 to-violet-600',
    trend: '+18%',
    progress: 84,
    link: '/employer/applications',
  },
  {
    label: 'Total Candidates',
    value: '86',
    description: 'Unique applicants',
    Icon: Users,
    iconStyle: 'bg-emerald-50 text-emerald-700',
    accent: 'from-emerald-500 to-emerald-600',
    trend: '+8%',
    progress: 68,
    link: '/employer/applications',
  },
  {
    label: 'Interviews',
    value: '12',
    description: 'Scheduled interviews',
    Icon: CalendarDays,
    iconStyle: 'bg-amber-50 text-amber-700',
    accent: 'from-amber-400 to-amber-500',
    trend: '+5%',
    progress: 52,
    link: '/employer/applications',
  },
]

const initialJobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    location: 'Addis Ababa',
    type: 'Full Time',
    applications: 32,
    newToday: 4,
    status: 'Published',
  },
  {
    id: 2,
    title: 'UI/UX Designer',
    location: 'Remote',
    type: 'Full Time',
    applications: 24,
    newToday: 2,
    status: 'Published',
  },
  {
    id: 3,
    title: 'Backend Developer',
    location: 'Addis Ababa',
    type: 'Contract',
    applications: 18,
    newToday: 1,
    status: 'Pending Approval',
  },
]

const initialApplications = [
  {
    id: 1,
    name: 'Abebe Kebede',
    email: 'abebe.kebede@example.com',
    position: 'Senior Frontend Developer',
    date: '2 hours ago',
    experience: '5 yrs React & TypeScript',
    matchScore: '94%',
    stage: 'New',
    initials: 'AK',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 2,
    name: 'Sara Mekonnen',
    email: 'sara.mekonnen@example.com',
    position: 'UI/UX Designer',
    date: 'Yesterday',
    experience: '4 yrs Product Design',
    matchScore: '91%',
    stage: 'Under Review',
    initials: 'SM',
    color: 'bg-violet-100 text-violet-700',
  },
  {
    id: 3,
    name: 'Daniel Tadesse',
    email: 'daniel.tadesse@example.com',
    position: 'Backend Developer',
    date: '2 days ago',
    experience: '6 yrs Node.js & Go',
    matchScore: '88%',
    stage: 'Shortlisted',
    initials: 'DT',
    color: 'bg-emerald-100 text-emerald-700',
  },
]

const fullTrendData = [
  { month: 'Jul', applications: 22, interviews: 4 },
  { month: 'Aug', applications: 35, interviews: 6 },
  { month: 'Sep', applications: 29, interviews: 5 },
  { month: 'Oct', applications: 48, interviews: 8 },
  { month: 'Nov', applications: 42, interviews: 7 },
  { month: 'Dec', applications: 65, interviews: 10 },
  { month: 'Jan', applications: 58, interviews: 9 },
  { month: 'Feb', applications: 82, interviews: 14 },
  { month: 'Mar', applications: 72, interviews: 11 },
  { month: 'Apr', applications: 95, interviews: 16 },
  { month: 'May', applications: 86, interviews: 15 },
  { month: 'Jun', applications: 124, interviews: 24 },
]

const hiringStages = [
  { label: 'Applied', value: 124, percent: 100, color: 'bg-blue-600' },
  { label: 'Under Review', value: 86, percent: 69, color: 'bg-violet-500' },
  { label: 'Shortlisted', value: 42, percent: 34, color: 'bg-amber-500' },
  { label: 'Interview', value: 24, percent: 19, color: 'bg-cyan-500' },
  { label: 'Hired', value: 12, percent: 10, color: 'bg-emerald-500' },
]

const sources = [
  {
    label: 'Direct applications',
    value: 52,
    count: 64,
    color: 'bg-blue-600',
    chartColor: '#2563eb',
  },
  {
    label: 'Job search',
    value: 28,
    count: 35,
    color: 'bg-violet-500',
    chartColor: '#8b5cf6',
  },
  {
    label: 'Referrals',
    value: 14,
    count: 17,
    color: 'bg-emerald-500',
    chartColor: '#10b981',
  },
  {
    label: 'Other sources',
    value: 6,
    count: 8,
    color: 'bg-amber-400',
    chartColor: '#fbbf24',
  },
]

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  )
}

function ApplicationsChart({ data, metric }) {
  const [hoveredIndex, setHoveredIndex] = useState(data.length - 1)

  const width = 720
  const height = 240
  const padding = { top: 24, right: 20, bottom: 34, left: 38 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  const maxValue = metric === 'applications' ? 140 : 30
  const ticks =
    metric === 'applications' ? [0, 35, 70, 105, 140] : [0, 8, 15, 22, 30]

  const strokeColor = metric === 'applications' ? '#2563eb' : '#7c3aed'
  const gradientId =
    metric === 'applications' ? 'applicationArea' : 'interviewArea'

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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2 font-medium">
            <span
              className={`h-3 w-3 rounded-full ${
                metric === 'applications' ? 'bg-blue-600' : 'bg-violet-600'
              }`}
            />
            {metric === 'applications'
              ? 'Applications received'
              : 'Interviews scheduled'}
          </span>
        </div>

        {activePoint && (
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
              metric === 'applications'
                ? 'bg-blue-50 text-blue-700'
                : 'bg-violet-50 text-violet-700'
            }`}
          >
            {activePoint.month}: {activePoint.value}{' '}
            {metric === 'applications' ? 'applications' : 'interviews'}
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Monthly recruitment trend chart"
        >
          <defs>
            <linearGradient id="applicationArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="interviewArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {ticks.map((value) => {
            const y =
              padding.top + chartHeight - (value / maxValue) * chartHeight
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
                  {value}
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
              stroke={metric === 'applications' ? '#bfdbfe' : '#ddd6fe'}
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

function HiringFunnel() {
  return (
    <div className="space-y-5">
      {hiringStages.map((stage) => (
        <div key={stage.label} className="group">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-700 transition-colors group-hover:text-slate-900">
              {stage.label}
            </span>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-slate-400">
                {stage.percent}%
              </span>
              <span className="text-sm font-bold tabular-nums text-slate-900">
                {stage.value}
              </span>
            </div>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${stage.color} transition-all duration-700`}
              style={{ width: `${stage.percent}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function ApplicationSources() {
  const [hoveredSource, setHoveredSource] = useState(null)
  const [selectedSource, setSelectedSource] = useState(null)

  const activeSource = hoveredSource || selectedSource

  const radius = 68
  const circumference = 2 * Math.PI * radius

  let accumulatedValue = 0

  const segments = sources.map((source) => {
    const segmentLength = (source.value / 100) * circumference
    const segment = {
      ...source,
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -((accumulatedValue / 100) * circumference),
    }

    accumulatedValue += source.value
    return segment
  })

  const handleSourceClick = (source) => {
    setSelectedSource((previous) =>
      previous?.label === source.label ? null : source
    )
  }

  return (
    <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center">
      {/* Interactive Donut Chart */}
      <div className="relative h-44 w-44 shrink-0">
        <svg
          viewBox="0 0 180 180"
          className="h-full w-full -rotate-90 overflow-visible"
          role="img"
          aria-label="Application sources breakdown"
        >
          {/* Background track */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="25"
          />

          {/* Colored source segments */}
          {segments.map((source) => {
            const isActive = activeSource?.label === source.label
            const hasActiveSource = Boolean(activeSource)

            return (
              <circle
                key={source.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={source.chartColor}
                strokeWidth={isActive ? 29 : 25}
                strokeDasharray={source.dashArray}
                strokeDashoffset={source.dashOffset}
                strokeLinecap="butt"
                opacity={hasActiveSource && !isActive ? 0.18 : 1}
                className="transition-all duration-300 ease-out"
                style={{
                  filter: isActive
                    ? `drop-shadow(0 2px 5px ${source.chartColor}66)`
                    : 'none',
                }}
              />
            )
          })}
        </svg>

        {/* Center information */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-full">
          <span
            className={`text-3xl font-bold tracking-tight tabular-nums transition-colors duration-200 ${
              activeSource ? 'text-slate-900' : 'text-slate-900'
            }`}
          >
            {activeSource ? `${activeSource.value}%` : '124'}
          </span>

          <span className="mt-1 max-w-[110px] px-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {activeSource ? activeSource.label : 'Applications'}
          </span>

          {activeSource && (
            <span className="mt-1 text-[10px] font-semibold text-slate-500">
              {activeSource.count} candidates
            </span>
          )}
        </div>
      </div>

      {/* Source Legend */}
      <div className="w-full space-y-2.5">
        {sources.map((source) => {
          const isActive = activeSource?.label === source.label

          return (
            <button
              key={source.label}
              type="button"
              onMouseEnter={() => setHoveredSource(source)}
              onMouseLeave={() => setHoveredSource(null)}
              onFocus={() => setHoveredSource(source)}
              onBlur={() => setHoveredSource(null)}
              onClick={() => handleSourceClick(source)}
              aria-pressed={selectedSource?.label === source.label}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ${
                isActive
                  ? 'border-slate-200 bg-slate-50 shadow-sm'
                  : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`h-3.5 w-3.5 shrink-0 rounded-full ${source.color} transition-transform duration-200 ${
                    isActive ? 'scale-125' : ''
                  }`}
                />
                <span
                  className={`truncate text-sm transition-colors ${
                    isActive
                      ? 'font-bold text-slate-900'
                      : 'font-medium text-slate-700'
                  }`}
                >
                  {source.label}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-400">
                  ({source.count})
                </span>
                <span
                  className={`text-sm font-bold tabular-nums transition-colors ${
                    isActive ? 'text-slate-900' : 'text-slate-700'
                  }`}
                >
                  {source.value}%
                </span>
              </div>
            </button>
          )
        })}

        <p className="pt-1 text-center text-[11px] text-slate-400">
          Hover over a source to highlight its chart segment.
        </p>
      </div>
    </div>
  )
}

function DashboardPage() {
  const [timeframe, setTimeframe] = useState('12M')
  const [chartMetric, setChartMetric] = useState('applications')
  const [jobFilter, setJobFilter] = useState('All')
  const [jobSearch, setJobSearch] = useState('')
  const [applicantFilter, setApplicantFilter] = useState('All')
  const [selectedApplicant, setSelectedApplicant] = useState(null)
  const [applications, setApplications] = useState(initialApplications)
  const [toastMessage, setToastMessage] = useState('')

  const triggerToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev))
    }, 3200)
  }

  const chartData = useMemo(
    () => (timeframe === '6M' ? fullTrendData.slice(-6) : fullTrendData),
    [timeframe]
  )

  const filteredJobs = useMemo(() => {
    return initialJobs.filter((job) => {
      const matchesStatus = jobFilter === 'All' || job.status === jobFilter
      const matchesSearch =
        job.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
        job.location.toLowerCase().includes(jobSearch.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }, [jobFilter, jobSearch])

  const filteredApplications = useMemo(() => {
    if (applicantFilter === 'All') return applications
    return applications.filter((app) => app.stage === applicantFilter)
  }, [applications, applicantFilter])

  const updateApplicantStage = (id, newStage) => {
    const target = applications.find((a) => a.id === id)
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, stage: newStage } : app))
    )
    setSelectedApplicant((prev) =>
      prev && prev.id === id ? { ...prev, stage: newStage } : prev
    )
    if (target) {
      triggerToast(`Moved ${target.name} to "${newStage}"`)
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      {/* Subtle Live Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-blue-100 bg-slate-900 px-5 py-3.5 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        {/* Dashboard header */}
        <header className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5">
              <Sparkles size={14} className="text-blue-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Employer Workspace
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
              Recruitment Overview
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your hiring activities, discover talented candidates, and
              keep your recruitment process moving.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/employer/jobs/create"
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-blue-700 px-6 text-base font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Plus size={20} />
              Post a Job
            </Link>
          </div>
        </header>

        {/* Company verification panel */}
        <section className="relative mb-9 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="absolute inset-y-0 left-0 w-1.5 bg-blue-600" />

          <div className="flex flex-col justify-between gap-6 p-6 pl-7 sm:p-7 sm:pl-8 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 sm:h-16 sm:w-16">
                <Building2 size={29} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-bold text-slate-900">
                    Your Company
                  </h2>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-600/20">
                    <AlertCircle size={14} />
                    Pending Verification
                  </span>
                </div>

                <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                  Keep your company information and recruitment team up to date.
                  Complete your verification to build trust with candidates.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 lg:justify-end">
              <Link
                to="/employer/company"
                className="inline-flex h-11 items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <Building2 size={18} />
                Manage Company
                <ChevronRight size={16} />
              </Link>

              <Link
                to="/employer/team"
                className="inline-flex h-11 items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <Users size={18} />
                Manage Team
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-10">
          <SectionHeading
            title="Hiring Statistics"
            description="A snapshot of your recruitment performance."
          />

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(
              ({
                label,
                value,
                description,
                Icon,
                iconStyle,
                accent,
                trend,
                progress,
                link,
              }) => (
                <Link
                  key={label}
                  to={link}
                  className="group relative block overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/60"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`}
                  />

                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconStyle}`}
                    >
                      <Icon size={22} strokeWidth={1.9} />
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      <TrendingUp size={13} />
                      {trend}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                      {value}
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">
                        {label}
                      </h3>
                      <ArrowRight
                        size={15}
                        className="text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-blue-600"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {description}
                    </p>
                  </div>

                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${accent}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </Link>
              )
            )}
          </div>
        </section>

        {/* Visual analytics */}
        <section className="mb-10">
          <SectionHeading
            title="Recruitment Analytics"
            description="Visual insights into your hiring activity and candidate pipeline."
          />

          <div className="grid gap-6 xl:grid-cols-3">
            {/* Applications trend */}
            <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm xl:col-span-2">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <Activity size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Recruitment Trends
                      </h3>
                      <p className="text-xs text-slate-500">
                        Monthly pipeline activity
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                    {[
                      { key: 'applications', label: 'Applications' },
                      { key: 'interviews', label: 'Interviews' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setChartMetric(item.key)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                          chartMetric === item.key
                            ? 'bg-white text-blue-700 shadow-sm'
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
                            ? 'bg-white text-blue-700 shadow-sm'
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
                  {chartMetric === 'applications' ? '124' : '24'}
                </span>
                <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <TrendingUp size={14} />
                  {chartMetric === 'applications'
                    ? '+18% growth'
                    : '+14% growth'}
                </span>
              </div>

              <ApplicationsChart data={chartData} metric={chartMetric} />
            </article>

            {/* Hiring funnel */}
            <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <Target size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Hiring Pipeline
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Candidate progress by stage
                  </p>
                </div>
              </div>

              <HiringFunnel />

              <div className="mt-6 rounded-xl bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <UserCheck size={18} />
                  <span className="text-sm font-bold">12 candidates hired</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-emerald-700/80">
                  Candidates who successfully completed your hiring process.
                </p>
              </div>
            </article>
          </div>

          {/* Application sources & snapshot */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Application Sources
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Hover over a source to highlight its chart segment
                  </p>
                </div>
              </div>
              <ApplicationSources />
            </article>

            <article className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-50/80 blur-2xl" />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Eye size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Recruitment Snapshot
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Your current hiring performance
                    </p>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-2xl font-bold tabular-nums text-slate-900">
                      69%
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Candidates under review
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-2xl font-bold tabular-nums text-slate-900">
                      10%
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Application-to-hire rate
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-50 p-4">
                  <div>
                    <p className="text-sm font-bold text-blue-900">
                      Keep your hiring moving
                    </p>
                    <p className="mt-1 text-xs text-blue-700">
                      Review your pending applications.
                    </p>
                  </div>
                  <Link
                    to="/employer/applications"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
                  >
                    Review Now
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Main dashboard content */}
        <div className="grid items-start gap-7 lg:grid-cols-3">
          {/* Job postings */}
          <section className="min-w-0 lg:col-span-2">
            <SectionHeading
              title="Recent Job Postings"
              description="Monitor the performance of your latest job listings."
              action={
                <Link
                  to="/employer/jobs"
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  View All Jobs
                  <ArrowRight size={16} />
                </Link>
              }
            />

            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                {['All', 'Published', 'Pending Approval'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setJobFilter(status)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      jobFilter === status
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Filter jobs or city..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              {filteredJobs.map((job, index) => {
                const published = job.status === 'Published'

                return (
                  <article
                    key={job.id}
                    className={`group p-6 transition-colors duration-200 hover:bg-slate-50/80 ${
                      index !== filteredJobs.length - 1
                        ? 'border-b border-slate-100'
                        : ''
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Link
                            to={`/employer/jobs/${job.id}`}
                            className="text-base font-bold text-slate-900 transition group-hover:text-blue-700"
                          >
                            {job.title}
                          </Link>
                          {published && (
                            <CheckCircle2
                              size={16}
                              className="shrink-0 text-emerald-600"
                            />
                          )}
                          {job.newToday > 0 && (
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                              +{job.newToday} today
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={15} className="text-slate-400" />
                            {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <BriefcaseBusiness
                              size={15}
                              className="text-slate-400"
                            />
                            {job.type}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                            <Users size={15} className="text-blue-600" />
                            {job.applications} applications
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ${
                            published
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                              : 'bg-amber-50 text-amber-700 ring-amber-600/20'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              published ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          {job.status}
                        </span>

                        <Link
                          to={`/employer/jobs/${job.id}`}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          Manage
                          <ChevronRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}

              {filteredJobs.length === 0 && (
                <div className="px-6 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <BriefcaseBusiness size={26} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    No matching job postings
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Try adjusting your status filter or search query to see your
                    job listings.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setJobFilter('All')
                      setJobSearch('')
                    }}
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Recent applicants */}
          <aside className="min-w-0">
            <SectionHeading
              title="Recent Applicants"
              description="Click a candidate to review or advance."
            />

            <div className="mb-4 flex flex-wrap gap-2">
              {['All', 'New', 'Under Review', 'Shortlisted'].map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setApplicantFilter(stage)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    applicantFilter === stage
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="space-y-4">
                {filteredApplications.map((application, index) => (
                  <div
                    key={application.id}
                    onClick={() => setSelectedApplicant(application)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedApplicant(application)
                      }
                    }}
                    className={`group -mx-3 cursor-pointer rounded-xl border border-transparent p-3 transition-all hover:border-blue-100 hover:bg-blue-50/40 ${
                      index !== filteredApplications.length - 1
                        ? 'border-b border-b-slate-100 pb-4'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-slate-50 ${application.color}`}
                      >
                        {application.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-blue-700">
                            {application.name}
                          </h3>
                          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            {application.matchScore} match
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs font-medium text-slate-600">
                          {application.position}
                        </p>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Clock size={12} />
                            {application.date}
                          </span>
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 group-hover:bg-blue-100 group-hover:text-blue-700">
                            {application.stage}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredApplications.length === 0 && (
                <div className="py-10 text-center">
                  <SlidersHorizontal
                    size={26}
                    className="mx-auto text-slate-300"
                  />
                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    No applicants in "{applicantFilter}"
                  </p>
                  <button
                    type="button"
                    onClick={() => setApplicantFilter('All')}
                    className="mt-3 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    Show All Applicants
                  </button>
                </div>
              )}

              <Link
                to="/employer/applications"
                className="mt-6 flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Manage All Applications
                <ArrowRight size={18} />
              </Link>
            </div>
          </aside>
        </div>

        {/* Footer note */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>HireHub Employer Workspace</p>
          <p>Manage your recruitment activities in one place.</p>
        </div>
      </div>

      {/* Candidate Review Modal */}
      {selectedApplicant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold ${selectedApplicant.color}`}
                >
                  {selectedApplicant.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedApplicant.name}
                    </h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {selectedApplicant.matchScore} Match
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {selectedApplicant.position}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedApplicant(null)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Experience</span>
                  <span className="font-semibold text-slate-800">
                    {selectedApplicant.experience}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Applied</span>
                  <span className="font-semibold text-slate-800">
                    {selectedApplicant.date}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Email</span>
                  <a
                    href={`mailto:${selectedApplicant.email}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
                  >
                    <Mail size={14} />
                    {selectedApplicant.email}
                  </a>
                </div>
              </div>

              <div>
                <label className="mb-2.5 block text-sm font-bold text-slate-800">
                  Move Candidate to Stage
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['Under Review', 'Shortlisted', 'Interview'].map((stage) => {
                    const active = selectedApplicant.stage === stage
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() =>
                          updateApplicantStage(selectedApplicant.id, stage)
                        }
                        className={`flex h-12 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-slate-50'
                        }`}
                      >
                        {active && <Check size={16} />}
                        {stage}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
              <button
                type="button"
                onClick={() =>
                  updateApplicantStage(selectedApplicant.id, 'Interview')
                }
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <CalendarPlus size={16} />
                Schedule Interview
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedApplicant(null)}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Close
                </button>
                <Link
                  to="/employer/applications"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Full Profile
                  <ExternalLink size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPage