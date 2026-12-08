
import { useState } from 'react'
import {
  LayoutDashboard,
  Users,
  Building2,
  BriefcaseBusiness,
  FileCheck,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Search,
  ShieldCheck,
  ArrowUpRight,
  Activity,
} from 'lucide-react'

const pendingCompanies = [
  {
    id: 1,
    name: 'Ethio Technology Solutions',
    industry: 'Information Technology',
    location: 'Addis Ababa, Ethiopia',
    submitted: 'Dec 7, 2026',
    initials: 'ET',
  },
  {
    id: 2,
    name: 'Blue Nile Consulting',
    industry: 'Consulting',
    location: 'Addis Ababa, Ethiopia',
    submitted: 'Dec 6, 2026',
    initials: 'BN',
  },
  {
    id: 3,
    name: 'Horizon Healthcare',
    industry: 'Healthcare',
    location: 'Hawassa, Ethiopia',
    submitted: 'Dec 5, 2026',
    initials: 'HH',
  },
]

const pendingJobs = [
  {
    id: 1,
    title: 'Senior Software Engineer',
    company: 'Ethio Technology Solutions',
    location: 'Addis Ababa',
    submitted: 'Dec 7, 2026',
  },
  {
    id: 2,
    title: 'Finance Manager',
    company: 'Blue Nile Consulting',
    location: 'Addis Ababa',
    submitted: 'Dec 6, 2026',
  },
  {
    id: 3,
    title: 'Registered Nurse',
    company: 'Horizon Healthcare',
    location: 'Hawassa',
    submitted: 'Dec 5, 2026',
  },
]

const recentActivity = [
  {
    id: 1,
    title: 'New company registration',
    description: 'Ethio Technology Solutions submitted verification.',
    time: '10 minutes ago',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 2,
    title: 'New job submitted',
    description: 'A company submitted a job for approval.',
    time: '35 minutes ago',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    id: 3,
    title: 'New user registered',
    description: 'A new job seeker joined HireHub.',
    time: '1 hour ago',
    color: 'bg-green-100 text-green-700',
  },
]

function DashboardPage() {
  const [companySearch, setCompanySearch] = useState('')

  const filteredCompanies = pendingCompanies.filter((company) =>
    company.name.toLowerCase().includes(companySearch.toLowerCase()),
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
      value: '186',
      change: '+8.2%',
      icon: Building2,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Published Jobs',
      value: '524',
      change: '+15.3%',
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

                  <span className="flex items-center gap-1 text-xs font-semibold text-green-700">
                    <TrendingUp size={14} />
                    {item.change}
                  </span>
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
              value: '12',
              icon: Building2,
              color: 'text-amber-700 bg-amber-50',
            },
            {
              label: 'Jobs Awaiting Approval',
              value: '28',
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
                12 Pending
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
              {filteredCompanies.length > 0 ? (
                filteredCompanies.map((company) => (
                  <div
                    key={company.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-700">
                        {company.initials}
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {company.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {company.industry}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {company.location}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Submitted {company.submitted}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                    >
                      <Eye size={15} />
                      Review
                    </button>
                  </div>
                ))
              ) : (
                <p className="p-8 text-center text-sm text-slate-500">
                  No matching companies found.
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 p-5">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-800"
              >
                View All Companies
                <ArrowUpRight size={16} />
              </button>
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
                28 Pending
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {pendingJobs.map((job) => (
                <div key={job.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {job.company}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {job.location} · Submitted {job.submitted}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                    >
                      <Eye size={15} />
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 p-5">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-800"
              >
                View All Job Submissions
                <ArrowUpRight size={16} />
              </button>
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