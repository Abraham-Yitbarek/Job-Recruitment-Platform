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
  ArrowUpRight,
  Sparkles,
  X,
  CheckCircle2,
  Filter,
  Eye,
  Laptop,
  Check,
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
    description:
      'Build resilient web applications, collaborate with product and backend teams, and mentor junior engineers.',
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
    description:
      'Design intuitive user journeys, scalable component systems, and high-impact digital products.',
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
    description:
      'Prepare financial models, budget forecasts, and variance reports to support strategic business decisions.',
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
    description:
      'Plan and execute paid and organic campaigns, track conversion metrics, and grow brand reach.',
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
    description:
      'Lead talent acquisition, onboarding workflows, performance reviews, and employee engagement.',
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

const workplaceOptions = [
  { label: 'All Workplaces', value: 'ALL' },
  { label: 'Remote', value: 'REMOTE' },
  { label: 'Hybrid', value: 'HYBRID' },
  { label: 'On-site', value: 'ONSITE' },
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
  const [workplaceFilter, setWorkplaceFilter] = useState('ALL')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [jobs, setJobs] = useState([])
  const [categories, setCategories] = useState([])
  const [savedJobs, setSavedJobs] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingJobId, setSavingJobId] = useState(null)
  const [sortBy, setSortBy] = useState('recent')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [previewJob, setPreviewJob] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const triggerToast = (message) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? '' : prev))
    }, 3200)
  }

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

      setJobs(backendJobs.length > 0 ? backendJobs : sampleJobs)
      setCategories(
        backendCategories.length > 0
          ? backendCategories
          : fallbackCategories.map((name) => ({ id: name, name }))
      )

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
      setError(
        'Showing sample opportunities because live jobs could not be loaded.'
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

  const clearFilters = () => {
    setSelectedTypes([])
    setSelectedCategories([])
    setWorkplaceFilter('ALL')
    setFeaturedOnly(false)
    setSearch('')
    setLocation('')
  }

  const handleSaveJob = async (job) => {
    if (job.isSample) {
      triggerToast('Sign in or view live listings to bookmark opportunities.')
      return
    }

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
        triggerToast(`Removed "${job.title}" from saved jobs`)
      } else {
        const response = await jobService.saveJob(job.id)

        setSavedJobs((previous) => ({
          ...previous,
          [job.id]: response.id,
        }))
        triggerToast(`Saved "${job.title}" to your list`)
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
      const searchText = search.toLowerCase().trim()
      const locationText = location.toLowerCase().trim()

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

      const matchesWorkplace =
        workplaceFilter === 'ALL' || job.location_type === workplaceFilter

      const matchesFeatured = !featuredOnly || Boolean(job.featured)

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesCategory &&
        matchesWorkplace &&
        matchesFeatured
      )
    })

    if (sortBy === 'recent') {
      result = [...result].sort((a, b) => {
        if (a.isSample || b.isSample) return 0
        return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      })
    } else {
      result = [...result].sort((a, b) => {
        if (a.isSample || b.isSample) return 0
        return new Date(a.created_at || 0) - new Date(b.created_at || 0)
      })
    }

    return result
  }, [
    jobs,
    search,
    location,
    selectedTypes,
    selectedCategories,
    workplaceFilter,
    featuredOnly,
    sortBy,
  ])

  const activeFilterCount =
    selectedTypes.length +
    selectedCategories.length +
    (workplaceFilter !== 'ALL' ? 1 : 0) +
    (featuredOnly ? 1 : 0)

  const FilterContent = () => (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <SlidersHorizontal size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Filters</h2>
            <p className="text-xs text-slate-400">Refine your search</p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
        >
          Clear all
        </button>
      </div>

      {/* Featured Toggle */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={() => setFeaturedOnly((prev) => !prev)}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-sm font-semibold transition ${
            featuredOnly
              ? 'border-amber-300 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sparkles size={16} className="text-amber-600" />
            Featured roles only
          </span>
          {featuredOnly && <Check size={16} className="text-amber-700" />}
        </button>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-800">Employment type</h3>

        <div className="mt-4 space-y-3">
          {employmentTypes.map((type) => (
            <label
              key={type.value}
              className="group flex cursor-pointer items-center justify-between gap-3 rounded-lg py-0.5 text-sm text-slate-600"
            >
              <span className="flex items-center gap-3">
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
                  className="h-4.5 w-4.5 rounded accent-blue-700"
                />
                <span className="font-medium transition group-hover:text-slate-900">
                  {type.label}
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-7 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-800">Categories</h3>

        <div className="mt-4 space-y-3">
          {categories.map((category) => (
            <label
              key={category.id}
              className="group flex cursor-pointer items-center gap-3 rounded-lg py-0.5 text-sm text-slate-600"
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
                className="h-4.5 w-4.5 rounded accent-blue-700"
              />
              <span className="font-medium transition group-hover:text-slate-900">
                {category.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="mt-6 rounded-xl bg-blue-50 p-3.5">
          <p className="text-xs font-bold text-blue-800">
            {activeFilterCount} filter{activeFilterCount === 1 ? '' : 's'}{' '}
            active
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  )

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-blue-100 bg-slate-900 px-5 py-3.5 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-white">
        <div className="pointer-events-none absolute -right-24 -top-36 h-[430px] w-[430px] rounded-full bg-blue-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-[350px] w-[350px] rounded-full bg-indigo-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-[1440px] px-6 py-14 sm:px-8 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5">
              <Sparkles size={14} className="text-blue-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Career opportunities
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Find work that
              <span className="text-blue-700"> moves you forward.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
              Explore opportunities from verified employers and discover the next
              step in your professional journey.
            </p>
          </div>

          {/* Search panel */}
          <div className="mt-9 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_12px_40px_rgba(15,23,42,0.07)]">
            <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
              <div className="flex min-w-0 items-center gap-3 rounded-xl px-4 py-2.5 transition focus-within:bg-slate-50">
                <Search size={21} className="shrink-0 text-blue-600" />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="job-search"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    What are you looking for?
                  </label>
                  <input
                    id="job-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Job title, company, or keyword"
                    className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400"
                  />
                </div>
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear job search"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="flex min-w-0 items-center gap-3 rounded-xl border-t border-slate-100 px-4 py-2.5 transition focus-within:bg-slate-50 md:border-l md:border-t-0">
                <MapPin size={21} className="shrink-0 text-blue-600" />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="job-location"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    Location
                  </label>
                  <input
                    id="job-location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="City or location"
                    className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400"
                  />
                </div>
                {location && (
                  <button
                    type="button"
                    onClick={() => setLocation('')}
                    aria-label="Clear location"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('job-results')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 text-sm font-bold text-white shadow-lg shadow-blue-700/15 transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-blue-700/25"
              >
                <Search size={18} />
                Search jobs
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-emerald-500" />
              Opportunities from verified employers
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-emerald-500" />
              Find roles that match your skills
            </span>
          </div>
        </div>
      </section>

      {/* Job search results */}
      <section
        id="job-results"
        className="mx-auto grid max-w-[1440px] gap-7 px-6 py-10 sm:px-8 lg:grid-cols-[285px_minmax(0,1fr)] lg:gap-8"
      >
        {/* Desktop filters */}
        <aside className="hidden h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:block">
          <FilterContent />
        </aside>

        <div className="min-w-0">
          {/* Results heading */}
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  Explore opportunities
                </h2>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tabular-nums text-blue-700">
                  {loading ? '...' : filteredJobs.length}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-500">
                {loading
                  ? 'Finding opportunities for you...'
                  : 'Discover roles that fit your experience and ambitions.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700 lg:hidden"
              >
                <Filter size={16} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-700 px-1.5 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setSortBy((previous) =>
                    previous === 'recent' ? 'oldest' : 'recent'
                  )
                }
                className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200"
              >
                <span className="hidden text-slate-400 sm:inline">Sort:</span>
                {sortBy === 'recent' ? 'Most recent' : 'Oldest'}
                <ChevronDown size={16} className="text-slate-400" />
              </button>
            </div>
          </div>

          {/* Enlarged Workplace Quick Filter Bar */}
          <div className="mb-6 flex flex-wrap gap-2">
            {workplaceOptions.map((wp) => {
              const active = workplaceFilter === wp.value
              return (
                <button
                  key={wp.value}
                  type="button"
                  onClick={() => setWorkplaceFilter(wp.value)}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  <Laptop size={14} />
                  {wp.label}
                </button>
              )
            })}
          </div>

          {/* Active filters */}
          {(search || location || activeFilterCount > 0) && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold text-slate-400">
                Active filters:
              </span>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {search}
                  <X size={13} />
                </button>
              )}
              {location && (
                <button
                  type="button"
                  onClick={() => setLocation('')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {location}
                  <X size={13} />
                </button>
              )}
              {workplaceFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setWorkplaceFilter('ALL')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {formatWorkplace(workplaceFilter)}
                  <X size={13} />
                </button>
              )}
              {featuredOnly && (
                <button
                  type="button"
                  onClick={() => setFeaturedOnly(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                >
                  Featured
                  <X size={13} />
                </button>
              )}
              {selectedTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    toggleSelection(type, selectedTypes, setSelectedTypes)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {formatEmploymentType(type)}
                  <X size={13} />
                </button>
              ))}
              {selectedCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    toggleSelection(
                      category,
                      selectedCategories,
                      setSelectedCategories
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {category}
                  <X size={13} />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="px-2.5 py-1 text-xs font-semibold text-slate-500 hover:text-red-600"
              >
                Clear
              </button>
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <div className="min-w-0 flex-1">{error}</div>
              <button
                type="button"
                onClick={() => setError('')}
                aria-label="Dismiss message"
                className="shrink-0 text-amber-700 hover:text-amber-900"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading available opportunities...
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <article
                    key={job.id}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_12px_35px_rgba(15,23,42,0.07)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-700 transition group-hover:from-blue-100 group-hover:to-indigo-100">
                          <Building2 size={25} />
                        </div>

                        <div className="min-w-0">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                              {job.category_name}
                            </span>
                            {job.featured && (
                              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-700">
                                Featured
                              </span>
                            )}
                          </div>

                          {job.isSample ? (
                            <h3 className="text-lg font-extrabold leading-snug text-slate-900">
                              {job.title}
                            </h3>
                          ) : (
                            <Link
                              to={`/jobs/${job.id}`}
                              className="text-lg font-extrabold leading-snug text-slate-900 transition hover:text-blue-700"
                            >
                              {job.title}
                            </Link>
                          )}

                          <p className="mt-1 text-sm font-semibold text-slate-600">
                            {job.company_name}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label={`Save ${job.title}`}
                        disabled={savingJobId === job.id}
                        onClick={() => handleSaveJob(job)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                          job.isSample
                            ? 'border-slate-200 text-slate-400 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700'
                            : savedJobs[job.id]
                              ? 'border-blue-200 bg-blue-50 text-blue-700'
                              : 'border-slate-200 text-slate-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                        title={
                          job.isSample
                            ? 'Sample listing'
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
                      {job.isSample && (
                        <span className="rounded-full border border-amber-100 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-700">
                          Sample listing
                        </span>
                      )}

                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-slate-700">
                        {formatEmploymentType(job.employment_type)}
                      </span>

                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-slate-700">
                        {formatWorkplace(job.location_type)}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 xl:grid-cols-3">
                      <div className="flex min-w-0 items-center gap-2.5 text-sm text-slate-600">
                        <MapPin size={16} className="shrink-0 text-slate-400" />
                        <span className="truncate">{job.location}</span>
                      </div>

                      <div className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-slate-700">
                        <BriefcaseBusiness
                          size={16}
                          className="shrink-0 text-slate-400"
                        />
                        <span className="truncate">{job.salary}</span>
                      </div>

                      <div className="flex items-center gap-2.5 text-sm text-slate-500">
                        <Clock size={16} className="shrink-0 text-slate-400" />
                        <span>{job.posted}</span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-400">
                        {job.isSample
                          ? 'Example opportunity'
                          : 'View full job description and requirements'}
                      </span>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPreviewJob(job)}
                          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye size={16} />
                          Quick preview
                        </button>

                        {job.isSample ? (
                          <span className="inline-flex h-11 items-center rounded-xl bg-slate-100 px-4 text-xs font-bold text-slate-500">
                            Sample opportunity
                          </span>
                        ) : (
                          <Link
                            to={`/jobs/${job.id}`}
                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white shadow-sm shadow-blue-700/10 transition hover:bg-blue-800 hover:shadow-md"
                          >
                            View details
                            <ArrowUpRight size={17} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <BriefcaseBusiness size={29} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    No opportunities found
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    We couldn&apos;t find jobs matching your current search. Try
                    adjusting your keywords or removing some filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800"
                  >
                    Reset all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-sm overflow-y-auto bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
              <span className="text-base font-bold text-slate-900">
                Filter Opportunities
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <FilterContent />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white hover:bg-blue-800"
            >
              Show {filteredJobs.length} Results
            </button>
          </div>
        </div>
      )}

      {/* Job Quick Preview Modal */}
      {previewJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setPreviewJob(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Building2 size={24} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    {previewJob.category_name}
                  </span>
                  <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                    {previewJob.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-500">
                    {previewJob.company_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewJob(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-slate-700">
                  {formatEmploymentType(previewJob.employment_type)}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-slate-700">
                  {formatWorkplace(previewJob.location_type)}
                </span>
                <span className="rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
                  {previewJob.salary}
                </span>
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin size={16} className="text-slate-400" />
                  <span>{previewJob.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock size={16} className="text-slate-400" />
                  <span>{previewJob.posted}</span>
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-600">
                {previewJob.description ||
                  'Open the full job posting to read complete responsibilities, qualifications, and application instructions.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
              <button
                type="button"
                onClick={() => setPreviewJob(null)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              {!previewJob.isSample && (
                <Link
                  to={`/jobs/${previewJob.id}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Open full listing
                  <ArrowUpRight size={17} />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobsPage