
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Filter,
  FileText,
  MapPin,
  CalendarDays,
  Eye,
  Download,
  Users,
  ArrowLeft,
} from 'lucide-react'

const sampleApplications = [
  {
    id: 1,
    name: 'Abebe Kebede',
    email: 'abebe@example.com',
    position: 'Senior Frontend Developer',
    location: 'Addis Ababa',
    date: 'Dec 7, 2026',
    status: 'Submitted',
    initials: 'AK',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 2,
    name: 'Sara Mekonnen',
    email: 'sara@example.com',
    position: 'UI/UX Designer',
    location: 'Addis Ababa',
    date: 'Dec 6, 2026',
    status: 'Shortlisted',
    initials: 'SM',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    id: 3,
    name: 'Daniel Tadesse',
    email: 'daniel@example.com',
    position: 'Backend Developer',
    location: 'Remote',
    date: 'Dec 5, 2026',
    status: 'Under Review',
    initials: 'DT',
    color: 'bg-green-100 text-green-700',
  },
  {
    id: 4,
    name: 'Hana Tesfaye',
    email: 'hana@example.com',
    position: 'Senior Frontend Developer',
    location: 'Hawassa',
    date: 'Dec 4, 2026',
    status: 'Interview Scheduled',
    initials: 'HT',
    color: 'bg-amber-100 text-amber-700',
  },
  {
    id: 5,
    name: 'Mekdes Alemu',
    email: 'mekdes@example.com',
    position: 'UI/UX Designer',
    location: 'Addis Ababa',
    date: 'Dec 3, 2026',
    status: 'Rejected',
    initials: 'MA',
    color: 'bg-red-100 text-red-700',
  },
]

const statusStyles = {
  Submitted: 'bg-blue-50 text-blue-700',
  'Under Review': 'bg-amber-50 text-amber-700',
  Shortlisted: 'bg-green-50 text-green-700',
  'Interview Scheduled': 'bg-purple-50 text-purple-700',
  Rejected: 'bg-red-50 text-red-700',
  Hired: 'bg-emerald-50 text-emerald-700',
}

function ApplicationsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const statuses = [
    'All',
    'Submitted',
    'Under Review',
    'Shortlisted',
    'Interview Scheduled',
    'Rejected',
    'Hired',
  ]

  const filteredApplications = sampleApplications.filter((application) => {
    const matchesSearch =
      application.name.toLowerCase().includes(search.toLowerCase()) ||
      application.position.toLowerCase().includes(search.toLowerCase()) ||
      application.email.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || application.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/employer/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-blue-700">
                Recruitment Management
              </p>

              <h1 className="mt-2 text-3xl font-bold text-slate-900">
                Job Applications
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Review candidates and manage your hiring pipeline.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <Users size={19} className="text-blue-700" />

              <span className="text-sm font-semibold text-slate-700">
                {sampleApplications.length} Applications
              </span>
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total Applications', value: '124' },
            { label: 'Under Review', value: '36' },
            { label: 'Shortlisted', value: '18' },
            { label: 'Interviews', value: '12' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm text-slate-500">
                {item.label}
              </p>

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
                placeholder="Search candidate or job title..."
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

        {/* Applications list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="font-bold text-slate-900">
              All Applications
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Showing {filteredApplications.length} applications
            </p>
          </div>

          {filteredApplications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="p-6 transition hover:bg-slate-50/70"
                >
                  <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                    <div className="flex items-start gap-4">
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${application.color}`}>
                        {application.initials}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-semibold text-slate-900">
                            {application.name}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status]}`}
                          >
                            {application.status}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {application.email}
                        </p>

                        <p className="mt-2 text-sm font-medium text-slate-700">
                          {application.position}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {application.location}
                          </span>

                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            Applied {application.date}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        title="View application"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                      >
                        <Eye size={17} />
                        <span className="hidden sm:inline">View</span>
                      </button>

                      <button
                        type="button"
                        title="View resume"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                      >
                        <FileText size={17} />
                        <span className="hidden sm:inline">Resume</span>
                      </button>

                      <button
                        type="button"
                        title="Download resume"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
                      >
                        <Download size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <FileText
                size={35}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 font-semibold text-slate-800">
                No applications found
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

export default ApplicationsPage