
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  SlidersHorizontal,
  Bookmark,
} from 'lucide-react'

import jobService from '../../services/jobService'

const employmentTypes = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'TEMPORARY', label: 'Temporary' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'FREELANCE', label: 'Freelance' },
]

const workplaceTypes = [
  { value: 'ONSITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
]

const getList = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

const formatLabel = (value) => {
  if (!value) return ''
  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const formatDate = (date) => {
  if (!date) return 'Recently posted'

  const postedDate = new Date(date)

  if (Number.isNaN(postedDate.getTime())) {
    return 'Recently posted'
  }

  const days = Math.floor(
    (Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (days <= 0) return 'Today'
  if (days === 1) return '1 day ago'
  if (days < 30) return `${days} days ago`

  const months = Math.floor(days / 30)

  if (months === 1) return '1 month ago'
  if (months < 12) return `${months} months ago`

  const years = Math.floor(months / 12)
  return years === 1 ? '1 year ago' : `${years} years ago`
}

const formatSalary = (job) => {
  if (!job.show_salary) return 'Salary not disclosed'

  if (job.salary_min == null && job.salary_max == null) {
    return 'Negotiable'
  }

  const currency = job.salary_currency || 'ETB'

  const formatAmount = (amount) =>
    Number(amount).toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })

  let salary = ''

  if (job.salary_min != null && job.salary_max != null) {
    salary = `${formatAmount(job.salary_min)} - ${formatAmount(job.salary_max)}`
  } else if (job.salary_min != null) {
    salary = `From ${formatAmount(job.salary_min)}`
  } else {
    salary = `Up to ${formatAmount(job.salary_max)}`
  }

  const period = job.salary_period
    ? ` / ${formatLabel(job.salary_period)}`
    : ''

  return `${currency} ${salary}${period}`
}

const getLocation = (job) => {
  if (job.location_type === 'REMOTE') {
    return job.country ? `Remote · ${job.country}` : 'Remote'
  }

  return [job.city, job.region, job.country]
    .filter(Boolean)
    .join(', ') || 'Location not specified'
}

function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [categories, setCategories] = useState([])
  const [savedJobs, setSavedJobs] = useState({})

  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [selectedTypes, setSelectedTypes] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedWorkplaces, setSelectedWorkplaces] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingJob, setSavingJob] = useState(null)

  useEffect(() => {
    loadPageData()
  }, [])

  const loadPageData = async () => {
    setLoading(true)
    setError('')

    try {
      const [jobsResponse, categoriesResponse] = await Promise.all([
        jobService.getJobs(),
        jobService.getCategories(),
      ])

      setJobs(getList(jobsResponse))
      setCategories(getList(categoriesResponse))

      // Saved jobs require authentication.
      if (localStorage.getItem('access_token')) {
        try {
          const savedResponse = await jobService.getSavedJobs()
          const savedList = getList(savedResponse)

          const savedMap = {}

          savedList.forEach((saved) => {
            if (saved.job) {
              savedMap[saved.job] = saved.id
            }
          })

          setSavedJobs(savedMap)
        } catch {
          setSavedJobs({})
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to load jobs. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const toggleSelection = (value, selected, setSelected) => {
    setSelected(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
    )
  }

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchTerm = search.trim().toLowerCase()
      const locationTerm = location.trim().toLowerCase()

      const matchesSearch =
        !searchTerm ||
        [
          job.title,
          job.company_name,
          job.description,
          job.requirements,
          job.responsibilities,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(searchTerm))

      const jobLocation = getLocation(job).toLowerCase()

      const matchesLocation =
        !locationTerm || jobLocation.includes(locationTerm)

      const matchesType =
        selectedTypes.length === 0 ||
        selectedTypes.includes(job.employment_type)

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(job.category)

      const matchesWorkplace =
        selectedWorkplaces.length === 0 ||
        selectedWorkplaces.includes(job.location_type)

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesCategory &&
        matchesWorkplace
      )
    })
  }, [
    jobs,
    search,
    location,
    selectedTypes,
    selectedCategories,
    selectedWorkplaces,
  ])

  const clearFilters = () => {
    setSelectedTypes([])
    setSelectedCategories([])
    setSelectedWorkplaces([])
    setSearch('')
    setLocation('')
  }

  const handleSaveJob = async (job) => {
    if (!localStorage.getItem('access_token')) {
      setError('Please sign in to save jobs.')
      return
    }

    if (savingJob === job.id) return

    setSavingJob(job.id)
    setError('')

    try {
      const savedJobId = savedJobs[job.id]

      if (savedJobId) {
        await jobService.removeSavedJob(savedJobId)

        setSavedJobs((previous) => {
          const updated = { ...previous }
          delete updated[job.id]
          return updated
        })
      } else {
        const saved = await jobService.saveJob(job.id)

        setSavedJobs((previous) => ({
          ...previous,
          [job.id]: saved.id,
        }))
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to update your saved jobs. Please try again.'
      )
    } finally {
      setSavingJob(null)
    }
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
              onClick={() => {
                setSearch(search.trim())
                setLocation(location.trim())
              }}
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
              onClick={clearFilters}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Clear all
            </button>
          </div>

          {/* Employment type */}
          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-800">
              Employment type
            </h3>

            <div className="mt-4 space-y-3">
              {employmentTypes.map((type) => (
                <label
                  key={type.value}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type.value)}
                    onChange={() =>
                      toggleSelection(
                        type.value,
                        selectedTypes,
                        setSelectedTypes
                      )
                    }
                    className="h-4 w-4 accent-blue-700"
                  />

                  {type.label}
                </label>
              ))}
            </div>
          </div>

          {/* Workplace */}
          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-800">
              Workplace
            </h3>

            <div className="mt-4 space-y-3">
              {workplaceTypes.map((type) => (
                <label
                  key={type.value}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={selectedWorkplaces.includes(type.value)}
                    onChange={() =>
                      toggleSelection(
                        type.value,
                        selectedWorkplaces,
                        setSelectedWorkplaces
                      )
                    }
                    className="h-4 w-4 accent-blue-700"
                  />

                  {type.label}
                </label>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-800">
              Categories
            </h3>

            <div className="mt-4 space-y-3">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={() =>
                      toggleSelection(
                        category.id,
                        selectedCategories,
                        setSelectedCategories
                      )
                    }
                    className="h-4 w-4 accent-blue-700"
                  />

                  {category.name}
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
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />

              <p className="mt-4 text-sm text-slate-500">
                Loading available jobs...
              </p>
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="space-y-4">
              {filteredJobs.map((job) => {
                const isSaved = Boolean(savedJobs[job.id])

                return (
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
                            {job.company_name || 'Company'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSaveJob(job)}
                        disabled={savingJob === job.id}
                        aria-label={
                          isSaved
                            ? `Remove ${job.title} from saved jobs`
                            : `Save ${job.title}`
                        }
                        title={isSaved ? 'Remove saved job' : 'Save job'}
                        className={`rounded-lg border p-2 transition ${
                          isSaved
                            ? 'border-blue-200 bg-blue-50 text-blue-700'
                            : 'border-slate-200 text-slate-400 hover:border-blue-200 hover:text-blue-700'
                        } disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        <Bookmark
                          size={19}
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {formatLabel(job.employment_type)}
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {formatLabel(job.location_type)}
                      </span>

                      {job.experience_level && (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                          {formatLabel(job.experience_level)}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-100 pt-5 text-sm text-slate-500">
                      <span className="flex items-center gap-2">
                        <MapPin size={16} />
                        {getLocation(job)}
                      </span>

                      <span className="flex items-center gap-2">
                        <BriefcaseBusiness size={16} />
                        {formatSalary(job)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock size={16} />
                        {formatDate(job.published_at || job.created_at)}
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
                )
              })}
            </div>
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

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 text-sm font-semibold text-blue-700 hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default JobsPage