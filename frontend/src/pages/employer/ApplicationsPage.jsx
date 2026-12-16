import { useMemo, useState } from 'react'
import {
  Search,
  Filter,
  FileText,
  MapPin,
  CalendarDays,
  Eye,
  Download,
  Users,
  BriefcaseBusiness,
  Clock,
  UserCheck,
  ArrowRight,
  SlidersHorizontal,
  Inbox,
  CheckCircle2,
  X,
  Mail,
  Sparkles,
  Check,
} from 'lucide-react'

const initialApplications = [
  {
    id: 1,
    name: 'Abebe Kebede',
    email: 'abebe@example.com',
    position: 'Senior Frontend Developer',
    location: 'Addis Ababa',
    date: 'Dec 7, 2026',
    experience: '5 yrs React & TypeScript',
    matchScore: '94%',
    summary:
      'Experienced frontend engineer specializing in React, performance optimization, and accessible design systems.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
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
    experience: '4 yrs Product Design',
    matchScore: '91%',
    summary:
      'Product designer focused on B2B workflows, interactive prototyping, and user research across web and mobile.',
    skills: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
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
    experience: '6 yrs Node.js & Go',
    matchScore: '89%',
    summary:
      'Backend systems engineer building scalable REST and event-driven APIs with PostgreSQL and Docker.',
    skills: ['Node.js', 'Go', 'PostgreSQL', 'Docker'],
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
    experience: '5 yrs React & GraphQL',
    matchScore: '92%',
    summary:
      'Frontend specialist with strong experience in state architecture, testing, and high-traffic dashboards.',
    skills: ['React', 'GraphQL', 'TypeScript', 'Vitest'],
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
    experience: '2 yrs UI Design',
    matchScore: '78%',
    summary:
      'Visual and interface designer creating clean web interfaces, marketing assets, and component libraries.',
    skills: ['Figma', 'UI Design', 'Wireframing', 'Illustrator'],
    status: 'Rejected',
    initials: 'MA',
    color: 'bg-red-100 text-red-700',
  },
]

const statusStyles = {
  Submitted: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  'Under Review': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Shortlisted: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'Interview Scheduled': 'bg-violet-50 text-violet-700 ring-violet-600/20',
  Rejected: 'bg-red-50 text-red-700 ring-red-600/20',
  Hired: 'bg-teal-50 text-teal-700 ring-teal-600/20',
}

const allStatuses = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Rejected',
  'Hired',
]

function ApplicationsPage() {
  const [applications, setApplications] = useState(initialApplications)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [activeApplication, setActiveApplication] = useState(null)
  const [modalTab, setModalTab] = useState('overview')
  const [toastMessage, setToastMessage] = useState('')

  const triggerToast = (message) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? '' : prev))
    }, 3200)
  }

  const statuses = ['All', ...allStatuses]
  const locations = useMemo(() => {
    const unique = Array.from(new Set(applications.map((a) => a.location)))
    return ['All', ...unique]
  }, [applications])

  const summaryCards = useMemo(() => {
    const underReviewCount = applications.filter(
      (a) => a.status === 'Under Review' || a.status === 'Submitted'
    ).length
    const shortlistedCount = applications.filter(
      (a) => a.status === 'Shortlisted'
    ).length
    const interviewCount = applications.filter(
      (a) => a.status === 'Interview Scheduled'
    ).length

    return [
      {
        label: 'Total Applications',
        value: String(119 + applications.length),
        description: 'All received applications',
        filterValue: 'All',
        Icon: FileText,
        iconStyle: 'bg-blue-50 text-blue-700',
        accent: 'from-blue-500 to-blue-600',
      },
      {
        label: 'Under Review',
        value: String(33 + underReviewCount),
        description: 'Awaiting evaluation',
        filterValue: 'Under Review',
        Icon: Clock,
        iconStyle: 'bg-amber-50 text-amber-700',
        accent: 'from-amber-400 to-amber-500',
      },
      {
        label: 'Shortlisted',
        value: String(17 + shortlistedCount),
        description: 'Promising candidates',
        filterValue: 'Shortlisted',
        Icon: UserCheck,
        iconStyle: 'bg-emerald-50 text-emerald-700',
        accent: 'from-emerald-500 to-emerald-600',
      },
      {
        label: 'Interviews',
        value: String(11 + interviewCount),
        description: 'Interview stage',
        filterValue: 'Interview Scheduled',
        Icon: CalendarDays,
        iconStyle: 'bg-violet-50 text-violet-700',
        accent: 'from-violet-500 to-violet-600',
      },
    ]
  }, [applications])

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const query = search.toLowerCase().trim()

      const matchesSearch =
        !query ||
        application.name.toLowerCase().includes(query) ||
        application.position.toLowerCase().includes(query) ||
        application.email.toLowerCase().includes(query) ||
        application.location.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'All' || application.status === statusFilter

      const matchesLocation =
        locationFilter === 'All' || application.location === locationFilter

      return matchesSearch && matchesStatus && matchesLocation
    })
  }, [applications, search, statusFilter, locationFilter])

  const handleStatusChange = (id, newStatus) => {
    const target = applications.find((a) => a.id === id)
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
    )
    setActiveApplication((prev) =>
      prev && prev.id === id ? { ...prev, status: newStatus } : prev
    )
    if (target) {
      triggerToast(`${target.name} updated to "${newStatus}"`)
    }
  }

  const openModal = (application, tab = 'overview') => {
    setActiveApplication(application)
    setModalTab(tab)
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-blue-100 bg-slate-900 px-5 py-3.5 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5">
              <BriefcaseBusiness size={14} className="text-blue-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Recruitment Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
              Job Applications
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Review candidates, evaluate applications, and manage your hiring
              pipeline from one place.
            </p>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Users size={21} />
            </div>
            <div>
              <p className="text-xl font-bold leading-5 tabular-nums text-slate-900">
                {applications.length}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Active candidate records
              </p>
            </div>
          </div>
        </header>

        {/* Summary cards */}
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Application Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A snapshot of your current hiring pipeline. Click a card to filter.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map(
              ({
                label,
                value,
                description,
                filterValue,
                Icon,
                iconStyle,
                accent,
              }) => {
                const isSelected = statusFilter === filterValue

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setStatusFilter(filterValue)}
                    className={`group relative overflow-hidden rounded-2xl border bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60 ${
                      isSelected
                        ? 'border-blue-300 ring-2 ring-blue-500/20'
                        : 'border-slate-200/80'
                    }`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`}
                    />

                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconStyle}`}
                      >
                        <Icon size={22} />
                      </div>

                      <ArrowRight
                        size={18}
                        className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
                      />
                    </div>

                    <div className="mt-5">
                      <p className="text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                        {value}
                      </p>
                      <h3 className="mt-1 text-sm font-bold text-slate-800 group-hover:text-blue-700">
                        {label}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-400">
                        {description}
                      </p>
                    </div>
                  </button>
                )
              }
            )}
          </div>
        </section>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Find Applications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Search candidates or filter by application status and location.
              </p>
            </div>

            <SlidersHorizontal size={20} className="text-slate-400" />
          </div>

          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by candidate name, email, job title, or city..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex items-center gap-2">
                <Filter size={17} className="shrink-0 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:min-w-[195px]"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status === 'All' ? 'All Statuses' : status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center gap-2">
                <MapPin size={17} className="shrink-0 text-slate-400" />
                <select
                  value={locationFilter}
                  onChange={(event) => setLocationFilter(event.target.value)}
                  className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:min-w-[165px]"
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'All' ? 'All Locations' : loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Enlarged Status Filter Pills */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {statuses.map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  {status === 'All' ? 'All Applications' : status}
                </button>
              )
            })}
          </div>
        </section>

        {/* Applications list */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                All Applications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Review candidates, update stages, or inspect resumes.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600">
              <Users size={15} />
              {filteredApplications.length}{' '}
              {filteredApplications.length === 1 ? 'result' : 'results'}
            </span>
          </div>

          {filteredApplications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredApplications.map((application) => (
                <article
                  key={application.id}
                  className="group p-6 transition-colors duration-200 hover:bg-slate-50/70"
                >
                  <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                    <div className="flex min-w-0 items-start gap-4">
                      <div
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-slate-50 ${application.color}`}
                      >
                        {application.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900 transition group-hover:text-blue-700">
                            {application.name}
                          </h3>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ring-1 ${
                              statusStyles[application.status] ||
                              'bg-slate-100 text-slate-600 ring-slate-300/30'
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {application.status}
                          </span>

                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            <Sparkles size={12} />
                            {application.matchScore} match
                          </span>
                        </div>

                        <p className="mt-1.5 break-all text-sm text-slate-500">
                          {application.email}
                        </p>

                        <p className="mt-2 text-sm font-semibold text-slate-800">
                          {application.position}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={14} className="text-slate-400" />
                            {application.location}
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                              size={14}
                              className="text-slate-400"
                            />
                            Applied {application.date}
                          </span>

                          <span className="font-medium text-slate-600">
                            {application.experience}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Enlarged Action & Stage Controls */}
                    <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 xl:border-0 xl:pt-0">
                      <select
                        aria-label={`Change status for ${application.name}`}
                        value={application.status}
                        onChange={(e) =>
                          handleStatusChange(application.id, e.target.value)
                        }
                        className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 outline-none transition hover:border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      >
                        {allStatuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => openModal(application, 'overview')}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:flex-none"
                      >
                        <Eye size={17} />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => openModal(application, 'resume')}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:flex-none"
                      >
                        <FileText size={17} />
                        Resume
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          triggerToast(
                            `Downloading ${application.name}'s resume...`
                          )
                        }
                        title="Download resume"
                        aria-label={`Download ${application.name}'s resume`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Inbox size={28} />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-900">
                No applications found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                We couldn&apos;t find any applications matching your search. Try
                changing your search term or active filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('All')
                  setLocationFilter('All')
                }}
                className="mt-5 inline-flex h-11 items-center rounded-xl bg-blue-50 px-5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
          <span>HireHub Recruitment Management</span>
          <span>{filteredApplications.length} applications displayed</span>
        </div>
      </div>

      {/* Candidate Overview & Resume Modal */}
      {activeApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setActiveApplication(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold ${activeApplication.color}`}
                >
                  {activeApplication.initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {activeApplication.name}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ${
                        statusStyles[activeApplication.status]
                      }`}
                    >
                      {activeApplication.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {activeApplication.position}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setActiveApplication(null)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex gap-2 border-b border-slate-100 bg-slate-50/60 px-6 pt-3">
              {[
                { id: 'overview', label: 'Candidate Overview' },
                { id: 'resume', label: 'Resume Preview' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalTab(tab.id)}
                  className={`rounded-t-xl border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    modalTab === tab.id
                      ? 'border-blue-700 bg-white text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-5 p-6">
              {modalTab === 'overview' ? (
                <>
                  <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Email</span>
                      <a
                        href={`mailto:${activeApplication.email}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
                      >
                        <Mail size={14} />
                        {activeApplication.email}
                      </a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Location</span>
                      <span className="font-semibold text-slate-800">
                        {activeApplication.location}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Applied Date</span>
                      <span className="font-semibold text-slate-800">
                        {activeApplication.date}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Role Match</span>
                      <span className="font-bold text-emerald-700">
                        {activeApplication.matchScore}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Summary
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {activeApplication.summary}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Update Stage
                    </h4>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {allStatuses.map((stage) => {
                        const active = activeApplication.status === stage
                        return (
                          <button
                            key={stage}
                            type="button"
                            onClick={() =>
                              handleStatusChange(activeApplication.id, stage)
                            }
                            className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                              active
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-slate-50'
                            }`}
                          >
                            {active && <Check size={14} />}
                            {stage}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {activeApplication.name} — Curriculum Vitae
                      </p>
                      <p className="text-xs text-slate-500">
                        {activeApplication.experience}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        triggerToast(
                          `Downloaded ${activeApplication.name}_CV.pdf`
                        )
                      }
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white transition hover:bg-blue-800"
                    >
                      <Download size={15} />
                      Download PDF
                    </button>
                  </div>

                  <p className="text-sm leading-6 text-slate-600">
                    {activeApplication.summary}
                  </p>

                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      Core Skills
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeApplication.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
              <button
                type="button"
                onClick={() => setActiveApplication(null)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ApplicationsPage