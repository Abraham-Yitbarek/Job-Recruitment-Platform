
import { Link, useNavigate } from 'react-router-dom'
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
  Bell,
  LogOut,
} from 'lucide-react'
import useAuthStore from '../../store/authStore'

const stats = [
  {
    label: 'Active Jobs',
    value: '8',
    change: 'Currently published',
    Icon: BriefcaseBusiness,
    color: 'bg-blue-50 text-blue-700',
  },
  {
    label: 'Total Applications',
    value: '124',
    change: 'Across all job postings',
    Icon: FileText,
    color: 'bg-purple-50 text-purple-700',
  },
  {
    label: 'Total Candidates',
    value: '86',
    change: 'Unique applicants',
    Icon: Users,
    color: 'bg-green-50 text-green-700',
  },
  {
    label: 'Interviews',
    value: '12',
    change: 'Scheduled interviews',
    Icon: CalendarDays,
    color: 'bg-amber-50 text-amber-700',
  },
]

const recentJobs = [
  {
    title: 'Senior Frontend Developer',
    location: 'Addis Ababa',
    type: 'Full Time',
    applications: 32,
    status: 'Published',
    color: 'bg-green-50 text-green-700',
  },
  {
    title: 'UI/UX Designer',
    location: 'Remote',
    type: 'Full Time',
    applications: 24,
    status: 'Published',
    color: 'bg-green-50 text-green-700',
  },
  {
    title: 'Backend Developer',
    location: 'Addis Ababa',
    type: 'Contract',
    applications: 18,
    status: 'Pending Approval',
    color: 'bg-amber-50 text-amber-700',
  },
]

const recentApplications = [
  {
    name: 'Abebe Kebede',
    position: 'Senior Frontend Developer',
    date: '2 hours ago',
    initials: 'AK',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    name: 'Sara Mekonnen',
    position: 'UI/UX Designer',
    date: 'Yesterday',
    initials: 'SM',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    name: 'Daniel Tadesse',
    position: 'Backend Developer',
    date: '2 days ago',
    initials: 'DT',
    color: 'bg-green-100 text-green-700',
  },
]

function DashboardPage() {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Employer Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Recruitment Overview
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor your recruitment activities and manage your hiring process.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-500 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <Link
              to="/employer/jobs/create"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Plus size={19} />
              Post a Job
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={18} />
              Log Out
            </button>
          </div>
        </div>

        {/* Company overview */}
        <div className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Building2 size={30} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Your Company
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your company profile and recruitment team.
              </p>

              <span className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                Verification status: Pending
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/employer/company"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Manage Company
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/employer/team"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Manage Team
              <Users size={17} />
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, change, Icon, color }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${color}`}>
                  <Icon size={22} />
                </div>

                <TrendingUp size={17} className="text-slate-300" />
              </div>

              <h3 className="mt-5 text-3xl font-bold text-slate-900">
                {value}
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
          {/* Job postings */}
          <section className="lg:col-span-2">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Job Postings
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Overview of your latest job listings.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/employer/jobs"
                  className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  View All
                </Link>

                <Link
                  to="/employer/jobs/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  <Plus size={17} />
                  Create New Job
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {recentJobs.map((job, index) => (
                <div
                  key={job.title}
                  className={`p-5 ${
                    index !== recentJobs.length - 1
                      ? 'border-b border-slate-100'
                      : ''
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {job.title}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {job.location}
                        </span>

                        <span className="flex items-center gap-1">
                          <BriefcaseBusiness size={14} />
                          {job.type}
                        </span>

                        <span className="flex items-center gap-1">
                          <Users size={14} />
                          {job.applications} applications
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${job.color}`}
                    >
                      {job.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent applicants */}
          <aside>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Applicants
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Latest candidate applications.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="space-y-5">
                {recentApplications.map((application) => (
                  <div
                    key={application.name}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${application.color}`}
                    >
                      {application.initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {application.name}
                      </h3>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {application.position}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />
                        {application.date}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                to="/employer/applications"
                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-50 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Manage Applications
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