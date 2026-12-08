
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  BriefcaseBusiness,
  MapPin,
  Users,
  CalendarDays,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Filter,
} from 'lucide-react'

const sampleJobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    department: 'Engineering',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full Time',
    applications: 32,
    posted: 'Dec 2, 2026',
    status: 'Published',
  },
  {
    id: 2,
    title: 'UI/UX Designer',
    department: 'Design',
    location: 'Remote',
    type: 'Full Time',
    applications: 24,
    posted: 'Dec 1, 2026',
    status: 'Published',
  },
  {
    id: 3,
    title: 'Backend Developer',
    department: 'Engineering',
    location: 'Addis Ababa, Ethiopia',
    type: 'Contract',
    applications: 18,
    posted: 'Dec 5, 2026',
    status: 'Pending Approval',
  },
  {
    id: 4,
    title: 'Marketing Specialist',
    department: 'Marketing',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full Time',
    applications: 0,
    posted: 'Dec 6, 2026',
    status: 'Draft',
  },
  {
    id: 5,
    title: 'Junior Accountant',
    department: 'Finance',
    location: 'Hawassa, Ethiopia',
    type: 'Full Time',
    applications: 15,
    posted: 'Nov 28, 2026',
    status: 'Closed',
  },
]

const statusStyles = {
  Published: 'bg-green-50 text-green-700',
  'Pending Approval': 'bg-amber-50 text-amber-700',
  Draft: 'bg-slate-100 text-slate-600',
  Closed: 'bg-red-50 text-red-700',
}

function JobsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const statuses = [
    'All',
    'Published',
    'Pending Approval',
    'Draft',
    'Closed',
  ]

  const filteredJobs = sampleJobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.department.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || job.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Recruitment Management
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              My Job Postings
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create, manage, and monitor your company's vacancies.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <Plus size={19} />
            Create New Job
          </button>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total Jobs', value: '5' },
            { label: 'Published', value: '2' },
            { label: 'Pending Approval', value: '1' },
            { label: 'Total Applications', value: '89' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm text-slate-500">{item.label}</p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={19}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search job title or department..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-center gap-3">
              <Filter size={18} className="text-slate-400" />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Jobs list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="font-bold text-slate-900">
                All Job Postings
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Showing {filteredJobs.length} job postings
              </p>
            </div>

            <BriefcaseBusiness size={21} className="text-slate-400" />
          </div>

          {filteredJobs.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-6 transition hover:bg-slate-50/70"
                >
                  <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-slate-900">
                          {job.title}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[job.status]}`}
                        >
                          {job.status}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-slate-500">
                        {job.department} Department
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-400">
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

                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {job.posted}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="View job"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        type="button"
                        title="Edit job"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        title="More options"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100"
                      >
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <BriefcaseBusiness
                size={35}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 font-semibold text-slate-800">
                No jobs found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default JobsPage