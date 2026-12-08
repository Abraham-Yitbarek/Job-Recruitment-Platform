
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  FileText,
  Bookmark,
  CalendarDays,
  ArrowRight,
  MapPin,
  Clock,
  TrendingUp,
  Search,
  Bell,
} from 'lucide-react'

const stats = [
  {
    label: 'Applications Sent',
    value: '12',
    change: 'Across all jobs',
    Icon: FileText,
    color: 'bg-blue-50 text-blue-700',
  },
  {
    label: 'Interviews',
    value: '3',
    change: 'Upcoming and completed',
    Icon: CalendarDays,
    color: 'bg-purple-50 text-purple-700',
  },
  {
    label: 'Saved Jobs',
    value: '8',
    change: 'Jobs you bookmarked',
    Icon: Bookmark,
    color: 'bg-amber-50 text-amber-700',
  },
  {
    label: 'Profile Views',
    value: '24',
    change: 'Your recent visibility',
    Icon: TrendingUp,
    color: 'bg-green-50 text-green-700',
  },
]

const applications = [
  {
    title: 'Senior Frontend Developer',
    company: 'TechNova Solutions',
    location: 'Addis Ababa, Ethiopia',
    date: 'Applied 2 days ago',
    status: 'Under Review',
    color: 'bg-amber-50 text-amber-700',
  },
  {
    title: 'UI/UX Designer',
    company: 'Creative Studio',
    location: 'Remote',
    date: 'Applied 5 days ago',
    status: 'Shortlisted',
    color: 'bg-green-50 text-green-700',
  },
  {
    title: 'React Developer',
    company: 'Digital Systems PLC',
    location: 'Addis Ababa, Ethiopia',
    date: 'Applied 1 week ago',
    status: 'Submitted',
    color: 'bg-blue-50 text-blue-700',
  },
]

function DashboardPage() {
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
            <button className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-500 transition hover:bg-slate-100">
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
          {stats.map(({ label, value, change, Icon, color }) => (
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
              {applications.map((application, index) => (
                <div
                  key={application.title}
                  className={`p-5 ${
                    index !== applications.length - 1
                      ? 'border-b border-slate-100'
                      : ''
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {application.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-600">
                        {application.company}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {application.location}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {application.date}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${application.color}`}
                    >
                      {application.status}
                    </span>
                  </div>
                </div>
              ))}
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