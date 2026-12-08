
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  SlidersHorizontal,
  Bookmark,
  ChevronDown,
} from 'lucide-react'

const sampleJobs = [
  {
    id: '1',
    title: 'Senior Software Engineer',
    company: 'EthioTech Solutions',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full-time',
    workplace: 'Hybrid',
    salary: 'Negotiable',
    category: 'Technology',
    posted: '2 days ago',
    featured: true,
  },
  {
    id: '2',
    title: 'UI/UX Product Designer',
    company: 'Creative Digital Agency',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full-time',
    workplace: 'Remote',
    salary: 'Negotiable',
    category: 'Design',
    posted: '1 day ago',
    featured: false,
  },
  {
    id: '3',
    title: 'Financial Analyst',
    company: 'East Africa Finance',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full-time',
    workplace: 'On-site',
    salary: 'ETB 25,000 - 40,000',
    category: 'Finance',
    posted: '3 days ago',
    featured: false,
  },
  {
    id: '4',
    title: 'Digital Marketing Specialist',
    company: 'Growth Media Ethiopia',
    location: 'Remote',
    type: 'Contract',
    workplace: 'Remote',
    salary: 'Negotiable',
    category: 'Marketing',
    posted: '4 days ago',
    featured: false,
  },
  {
    id: '5',
    title: 'Human Resources Manager',
    company: 'Horizon Business Group',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full-time',
    workplace: 'On-site',
    salary: 'Negotiable',
    category: 'Human Resources',
    posted: '5 days ago',
    featured: false,
  },
]

const employmentTypes = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance',
]

const categories = [
  'Technology',
  'Design',
  'Finance',
  'Marketing',
  'Healthcare',
  'Education',
  'Human Resources',
]

function JobsPage() {
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [selectedTypes, setSelectedTypes] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])

  const filteredJobs = sampleJobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase())

    const matchesLocation =
      job.location.toLowerCase().includes(location.toLowerCase())

    const matchesType =
      selectedTypes.length === 0 ||
      selectedTypes.includes(job.type)

    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(job.category)

    return (
      matchesSearch &&
      matchesLocation &&
      matchesType &&
      matchesCategory
    )
  })

  const toggleSelection = (value, selected, setSelected) => {
    setSelected(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Page heading */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Explore opportunities
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Find your next opportunity
          </h1>

          <p className="mt-3 text-slate-500">
            Discover jobs that match your skills, experience, and ambitions.
          </p>

          {/* Search */}
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row">
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search size={20} className="text-slate-400" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Job title, company, or keyword"
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <div className="hidden h-10 w-px bg-slate-200 sm:block" />

            <div className="flex flex-1 items-center gap-3 px-3">
              <MapPin size={20} className="text-slate-400" />

              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City or location"
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <button
              type="button"
              className="rounded-xl bg-blue-700 px-8 py-3 font-semibold text-white transition hover:bg-blue-800"
            >
              Search Jobs
            </button>
          </div>
        </div>
      </section>

      {/* Results and filters */}
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[260px_1fr]">

        {/* Filters */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <SlidersHorizontal size={18} />
              Filters
            </h2>

            <button
              type="button"
              onClick={() => {
                setSelectedTypes([])
                setSelectedCategories([])
                setSearch('')
                setLocation('')
              }}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Clear all
            </button>
          </div>

          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-800">
              Employment type
            </h3>

            <div className="mt-4 space-y-3">
              {employmentTypes.map((type) => (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type)}
                    onChange={() =>
                      toggleSelection(type, selectedTypes, setSelectedTypes)
                    }
                    className="h-4 w-4 accent-blue-700"
                  />

                  {type}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-800">
              Categories
            </h3>

            <div className="mt-4 space-y-3">
              {categories.map((category) => (
                <label
                  key={category}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() =>
                      toggleSelection(
                        category,
                        selectedCategories,
                        setSelectedCategories
                      )
                    }
                    className="h-4 w-4 accent-blue-700"
                  />

                  {category}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Job listings */}
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Available jobs
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Showing {filteredJobs.length} opportunities
              </p>
            </div>

            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600"
            >
              Most recent
              <ChevronDown size={16} />
            </button>
          </div>

          <div className="space-y-4">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <article
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                        <Building2 size={26} />
                      </div>

                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="text-lg font-bold text-slate-900 hover:text-blue-700"
                        >
                          {job.title}
                        </Link>

                        <p className="mt-1 text-sm text-slate-500">
                          {job.company}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Save ${job.title}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:border-blue-200 hover:text-blue-700"
                    >
                      <Bookmark size={19} />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {job.featured && (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        Featured
                      </span>
                    )}

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                      {job.type}
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                      {job.workplace}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-100 pt-5 text-sm text-slate-500">
                    <span className="flex items-center gap-2">
                      <MapPin size={16} />
                      {job.location}
                    </span>

                    <span className="flex items-center gap-2">
                      <BriefcaseBusiness size={16} />
                      {job.salary}
                    </span>

                    <span className="flex items-center gap-2">
                      <Clock size={16} />
                      {job.posted}
                    </span>
                  </div>

                  <div className="mt-5 flex justify-end">
                    <Link
                      to={`/jobs/${job.id}`}
                      className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <BriefcaseBusiness
                  size={38}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 font-bold text-slate-900">
                  No jobs found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default JobsPage