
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
  ChevronDown,
} from 'lucide-react'

import jobService from '../../services/jobService'

const sampleJobs = [
  {
    id: 'sample-1',
    title: 'Senior Software Engineer',
    company_name: 'EthioTech Solutions',
    location: 'Addis Ababa, Ethiopia',
    employment_type: 'FULL_TIME',
    location_type: 'HYBRID',
    salary: 'Negotiable',
    category_name: 'Technology',
    posted: '2 days ago',
    featured: true,
    isSample: true,
  },
  {
    id: 'sample-2',
    title: 'UI/UX Product Designer',
    company_name: 'Creative Digital Agency',
    location: 'Addis Ababa, Ethiopia',
    employment_type: 'FULL_TIME',
    location_type: 'REMOTE',
    salary: 'Negotiable',
    category_name: 'Design',
    posted: '1 day ago',
    featured: false,
    isSample: true,
  },
  {
    id: 'sample-3',
    title: 'Financial Analyst',
    company_name: 'East Africa Finance',
    location: 'Addis Ababa, Ethiopia',
    employment_type: 'FULL_TIME',
    location_type: 'ONSITE',
    salary: 'ETB 25,000 - 40,000',
    category_name: 'Finance',
    posted: '3 days ago',
    featured: false,
    isSample: true,
  },
  {
    id: 'sample-4',
    title: 'Digital Marketing Specialist',
    company_name: 'Growth Media Ethiopia',
    location: 'Remote',
    employment_type: 'CONTRACT',
    location_type: 'REMOTE',
    salary: 'Negotiable',
    category_name: 'Marketing',
    posted: '4 days ago',
    featured: false,
    isSample: true,
  },
  {
    id: 'sample-5',
    title: 'Human Resources Manager',
    company_name: 'Horizon Business Group',
    location: 'Addis Ababa, Ethiopia',
    employment_type: 'FULL_TIME',
    location_type: 'ONSITE',
    salary: 'Negotiable',
    category_name: 'Human Resources',
    posted: '5 days ago',
    featured: false,
    isSample: true,
  },
]

const employmentTypes = [
  { label: 'Full-time', value: 'FULL_TIME' },
  { label: 'Part-time', value: 'PART_TIME' },
  { label: 'Contract', value: 'CONTRACT' },
  { label: 'Temporary', value: 'TEMPORARY' },
  { label: 'Internship', value: 'INTERNSHIP' },
  { label: 'Freelance', value: 'FREELANCE' },
]

const fallbackCategories = [
  'Technology',
  'Design',
  'Finance',
  'Marketing',
  'Healthcare',
  'Education',
  'Human Resources',
]

const getList = (response) => {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.results)) return response.results
  return []
}

const formatEmploymentType = (value) => {
  const type = employmentTypes.find((item) => item.value === value)
  return type?.label || value?.replaceAll('_', ' ') || 'Not specified'
}

const formatWorkplace = (value) => {
  const workplaces = {
    ONSITE: 'On-site',
    REMOTE: 'Remote',
    HYBRID: 'Hybrid',
  }

  return workplaces[value] || value || 'Not specified'
}

const formatSalary = (job) => {
  if (job.salary) return job.salary

  if (!job.show_salary || (job.salary_min == null && job.salary_max == null)) {
    return 'Negotiable'
  }

  const currency = job.salary_currency || 'ETB'
  const period = job.salary_period
    ? ` / ${job.salary_period.toLowerCase()}`
    : ''

  if (job.salary_min != null && job.salary_max != null) {
    return `${currency} ${Number(job.salary_min).toLocaleString()} - ${Number(job.salary_max).toLocaleString()}${period}`
  }

  if (job.salary_min != null) {
    return `From ${currency} ${Number(job.salary_min).toLocaleString()}${period}`
  }

  return `Up to ${currency} ${Number(job.salary_max).toLocaleString()}${period}`
}

const formatPostedDate = (date) => {
  if (!date) return 'Recently posted'

  const postedDate = new Date(date)

  if (Number.isNaN(postedDate.getTime())) return 'Recently posted'

  const days = Math.floor(
    (Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (days <= 0) return 'Today'
  if (days === 1) return '1 day ago'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`

  return `${Math.floor(days / 30)} months ago`
}

const normalizeJob = (job) => ({
  ...job,
  company_name: job.company_name || job.company?.name || 'Company',
  location:
    job.location ||
    [job.city, job.region, job.country].filter(Boolean).join(', ') ||
    'Location not specified',
  category_name: job.category_name || job.category?.name || 'Other',
  salary: formatSalary(job),
  posted: job.posted || formatPostedDate(job.created_at),
  isSample: false,
})

function JobsPage() {
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [selectedTypes, setSelectedTypes] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [jobs, setJobs] = useState([])
  const [categories, setCategories] = useState([])
  const [savedJobs, setSavedJobs] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingJobId, setSavingJobId] = useState(null)
  const [sortBy, setSortBy] = useState('recent')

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

      const backendJobs = getList(jobsResponse).map(normalizeJob)
      const backendCategories = getList(categoriesResponse)

      // Use the original sample listings when the API has no published jobs.
      setJobs(backendJobs.length > 0 ? backendJobs : sampleJobs)
      setCategories(
        backendCategories.length > 0
          ? backendCategories
          : fallbackCategories.map((name) => ({ id: name, name }))
      )

      // Only backend jobs can be saved.
      if (localStorage.getItem('access_token') && backendJobs.length > 0) {
        try {
          const savedResponse = await jobService.getSavedJobs()
          const savedList = getList(savedResponse)

          const savedMap = {}

          savedList.forEach((saved) => {
            const jobId =
              typeof saved.job === 'object' ? saved.job.id : saved.job

            if (jobId) savedMap[jobId] = saved.id
          })

          setSavedJobs(savedMap)
        } catch {
          setSavedJobs({})
        }
      }
    } catch (err) {
      console.error('Failed to load jobs:', err)
      setJobs(sampleJobs)
      setCategories(fallbackCategories.map((name) => ({ id: name, name })))
      setError('Showing sample opportunities because live jobs could not be loaded.')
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

  const handleSaveJob = async (job) => {
    if (job.isSample) return

    if (!localStorage.getItem('access_token')) {
      setError('Please sign in to save jobs.')
      return
    }

    setSavingJobId(job.id)

    try {
      if (savedJobs[job.id]) {
        await jobService.removeSavedJob(savedJobs[job.id])

        setSavedJobs((previous) => {
          const updated = { ...previous }
          delete updated[job.id]
          return updated
        })
      } else {
        const response = await jobService.saveJob(job.id)

        setSavedJobs((previous) => ({
          ...previous,
          [job.id]: response.id,
        }))
      }
    } catch (err) {
      console.error('Failed to update saved job:', err)
      setError('Could not update your saved jobs. Please try again.')
    } finally {
      setSavingJobId(null)
    }
  }

  const filteredJobs = useMemo(() => {
    let result = jobs.filter((job) => {
      const searchText = search.toLowerCase()
      const locationText = location.toLowerCase()

      const matchesSearch =
        !searchText ||
        job.title?.toLowerCase().includes(searchText) ||
        job.company_name?.toLowerCase().includes(searchText) ||
        job.description?.toLowerCase().includes(searchText)

      const matchesLocation =
        !locationText || job.location?.toLowerCase().includes(locationText)

      const matchesType =
        selectedTypes.length === 0 ||
        selectedTypes.includes(job.employment_type)

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(job.category_name)

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesCategory
      )
    })

    if (sortBy === 'recent') {
      result = [...result].sort((a, b) => {
        if (a.isSample || b.isSample) return 0
        return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      })
    }

    return result
  }, [jobs, search, location, selectedTypes, selectedCategories, sortBy])

  return (
    <div className="min-h-screen bg-slate-50">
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

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[260px_1fr]">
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
                    checked={selectedCategories.includes(category.name)}
                    onChange={() =>
                      toggleSelection(
                        category.name,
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

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Available jobs
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {loading
                  ? 'Loading opportunities...'
                  : `Showing ${filteredJobs.length} opportunities`}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setSortBy((previous) =>
                  previous === 'recent' ? 'oldest' : 'recent'
                )
              }
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600"
            >
              {sortBy === 'recent' ? 'Most recent' : 'Oldest'}
              <ChevronDown size={16} />
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
              Loading jobs...
            </div>
          ) : (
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
                          {job.isSample ? (
                            <h3 className="text-lg font-bold text-slate-900">
                              {job.title}
                            </h3>
                          ) : (
                            <Link
                              to={`/jobs/${job.id}`}
                              className="text-lg font-bold text-slate-900 hover:text-blue-700"
                            >
                              {job.title}
                            </Link>
                          )}

                          <p className="mt-1 text-sm text-slate-500">
                            {job.company_name}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label={`Save ${job.title}`}
                        disabled={job.isSample || savingJobId === job.id}
                        onClick={() => handleSaveJob(job)}
                        className={`rounded-lg border border-slate-200 p-2 transition ${
                          job.isSample
                            ? 'cursor-not-allowed text-slate-300'
                            : savedJobs[job.id]
                              ? 'border-blue-200 text-blue-700'
                              : 'text-slate-400 hover:border-blue-200 hover:text-blue-700'
                        }`}
                        title={
                          job.isSample
                            ? 'Sample listings cannot be saved'
                            : savedJobs[job.id]
                              ? 'Remove saved job'
                              : 'Save job'
                        }
                      >
                        <Bookmark
                          size={19}
                          fill={savedJobs[job.id] ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {job.featured && (
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          Featured
                        </span>
                      )}

                      {job.isSample && (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          Sample listing
                        </span>
                      )}

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {formatEmploymentType(job.employment_type)}
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {formatWorkplace(job.location_type)}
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
                      {job.isSample ? (
                        <span className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-500">
                          Sample opportunity
                        </span>
                      ) : (
                        <Link
                          to={`/jobs/${job.id}`}
                          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                        >
                          View Details
                        </Link>
                      )}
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
          )}
        </div>
      </section>
    </div>
  )
}

export default JobsPage