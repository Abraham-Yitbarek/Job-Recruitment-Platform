import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  Filter,
  FileText,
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
  Check,
  AlertCircle,
  RefreshCw,
  Building2,
  MapPin,
  GraduationCap,
  Award,
  Languages,
  ExternalLink,
  User,
  Briefcase,
  Globe,
  StickyNote,
  Send,
} from 'lucide-react'

import applicationService from '../../services/applicationService'
import companyService from '../../services/companyService'

const getList = (response) => {
  if (Array.isArray(response)) return response
  return response?.results || []
}

const statusLabels = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview Scheduled',
  INTERVIEW_COMPLETED: 'Interview Completed',
  OFFERED: 'Offered',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}

const statusStyles = {
  SUBMITTED: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  UNDER_REVIEW: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  SHORTLISTED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  INTERVIEW_SCHEDULED: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  INTERVIEW_COMPLETED: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  OFFERED: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20',
  HIRED: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/20',
  WITHDRAWN: 'bg-slate-100 text-slate-600 ring-slate-300/30',
}

const allowedTransitions = {
  SUBMITTED: ['UNDER_REVIEW', 'SHORTLISTED', 'REJECTED'],
  UNDER_REVIEW: ['SHORTLISTED', 'REJECTED'],
  SHORTLISTED: ['INTERVIEW_SCHEDULED', 'OFFERED', 'REJECTED'],
  INTERVIEW_SCHEDULED: ['INTERVIEW_COMPLETED', 'REJECTED'],
  INTERVIEW_COMPLETED: ['OFFERED', 'REJECTED'],
  OFFERED: ['HIRED', 'REJECTED'],
  HIRED: [],
  REJECTED: [],
  WITHDRAWN: [],
}

const avatarStyles = [
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-green-100 text-green-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
]

const getCandidateName = (application) =>
  application?.applicant_name?.trim() || 'Name not provided'

const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'C'

const formatDate = (date) => {
  if (!date) return 'Not available'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return 'Not available'

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatDateTime = (date) => {
  if (!date) return 'Date not available'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return 'Date not available'

  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const getResumeFilename = (application) =>
  application?.submitted_resume_filename || 'Submitted resume'

const hasResume = (application) =>
  Boolean(application?.submitted_resume_file)

const getCompanyId = (company) => company?.id ?? company?.pk

const getProfile = (application) =>
  application?.candidate_profile || null

const getLocation = (profile) =>
  [profile?.city, profile?.region, profile?.country]
    .filter(Boolean)
    .join(', ')

const formatYearsExperience = (years) => {
  if (years === null || years === undefined || years === '') {
    return 'Not specified'
  }

  return `${years} ${Number(years) === 1 ? 'year' : 'years'}`
}

const getNoteAuthor = (note) =>
  note?.author_name ||
  note?.created_by_name ||
  note?.author?.full_name ||
  note?.author?.email ||
  'Recruiter'

const getNoteDate = (note) =>
  note?.created_at || note?.created || note?.updated_at

function SectionHeading({ icon: Icon, title }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <Icon size={17} className="text-blue-700" />
      <h4 className="text-sm font-bold text-slate-900">{title}</h4>
    </div>
  )
}

function EmptyDetail({ children }) {
  return <p className="text-sm text-slate-400">{children}</p>
}

function ApplicationsPage() {
  const [companies, setCompanies] = useState([])
  const [selectedCompanyId, setSelectedCompanyId] = useState('')
  const [applications, setApplications] = useState([])

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [activeApplication, setActiveApplication] = useState(null)
  const [modalTab, setModalTab] = useState('overview')

  const [notes, setNotes] = useState([])
  const [noteDraft, setNoteDraft] = useState('')
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [savingNote, setSavingNote] = useState(false)
  const [notesError, setNotesError] = useState('')

  const [loadingCompanies, setLoadingCompanies] = useState(true)
  const [loadingApplications, setLoadingApplications] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [downloadingResume, setDownloadingResume] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')
  const [toastMessage, setToastMessage] = useState('')

  const applicationsRequestId = useRef(0)
  const notesRequestId = useRef(0)

  const triggerToast = (message) => {
    setToastMessage(message)

    window.setTimeout(() => {
      setToastMessage((previous) =>
        previous === message ? '' : previous
      )
    }, 3200)
  }

  const selectedCompany = useMemo(
    () =>
      companies.find(
        (company) =>
          String(getCompanyId(company)) === String(selectedCompanyId)
      ),
    [companies, selectedCompanyId]
  )

  const loadCompanies = async () => {
    setLoadingCompanies(true)
    setErrorMessage('')

    try {
      const response = await companyService.getCompanies()
      const companyList = getList(response)

      setCompanies(companyList)

      if (companyList.length > 0) {
        const firstCompanyId = getCompanyId(companyList[0])

        setSelectedCompanyId((current) => {
          const stillExists = companyList.some(
            (company) =>
              String(getCompanyId(company)) === String(current)
          )

          return stillExists && current
            ? current
            : String(firstCompanyId)
        })
      } else {
        setSelectedCompanyId('')
        setApplications([])
      }
    } catch (error) {
      console.error('Failed to load employer companies:', error)

      setErrorMessage(
        error.response?.data?.detail ||
          'Unable to load your company information.'
      )
    } finally {
      setLoadingCompanies(false)
    }
  }

  const loadApplications = async (companyId, filters, requestId) => {
    if (!companyId) {
      setApplications([])
      setLoadingApplications(false)
      return
    }

    try {
      const response = await applicationService.getCompanyApplications(
        companyId,
        filters
      )

      if (requestId !== applicationsRequestId.current) return

      const applicationList = getList(response)

      setApplications(applicationList)

      setActiveApplication((current) => {
        if (!current) return null

        return (
          applicationList.find(
            (application) =>
              String(application.id) === String(current.id)
          ) || null
        )
      })

      setErrorMessage('')
    } catch (error) {
      if (requestId !== applicationsRequestId.current) return

      console.error('Failed to load company applications:', error)

      setApplications([])

      setErrorMessage(
        error.response?.data?.detail ||
          'Unable to load applications for this company.'
      )
    } finally {
      if (requestId === applicationsRequestId.current) {
        setLoadingApplications(false)
      }
    }
  }

  useEffect(() => {
    loadCompanies()
  }, [])

  // Backend filtering with a short debounce and stale-request protection.
  useEffect(() => {
    const requestId = ++applicationsRequestId.current

    if (!selectedCompanyId) {
      setApplications([])
      setLoadingApplications(false)
      return undefined
    }

    setLoadingApplications(true)

    const filters = {}

    if (search.trim()) {
      filters.search = search.trim()
    }

    if (statusFilter !== 'All') {
      filters.status = statusFilter
    }

    const timeoutId = window.setTimeout(() => {
      loadApplications(selectedCompanyId, filters, requestId)
    }, 300)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [selectedCompanyId, search, statusFilter])

  // Load private recruiter notes only when the notes tab is opened.
  useEffect(() => {
    if (!activeApplication?.id || modalTab !== 'notes') {
      return undefined
    }

    const requestId = ++notesRequestId.current
    let cancelled = false

    const loadNotes = async () => {
      setLoadingNotes(true)
      setNotesError('')

      try {
        const response =
          await applicationService.getInternalRecruiterNotes(
            activeApplication.id
          )

        if (cancelled || requestId !== notesRequestId.current) return

        setNotes(getList(response))
      } catch (error) {
        if (cancelled || requestId !== notesRequestId.current) return

        console.error('Failed to load recruiter notes:', error)

        setNotesError(
          error.response?.data?.detail ||
            'Unable to load internal recruiter notes.'
        )
      } finally {
        if (!cancelled && requestId === notesRequestId.current) {
          setLoadingNotes(false)
        }
      }
    }

    loadNotes()

    return () => {
      cancelled = true
    }
  }, [activeApplication?.id, modalTab])

  const allStatuses = useMemo(
    () => [
      'All',
      ...Object.keys(statusLabels).filter(
        (status) => status !== 'WITHDRAWN'
      ),
    ],
    []
  )

  const summaryCards = useMemo(() => {
    const count = (statuses) =>
      applications.filter((application) =>
        statuses.includes(application.status)
      ).length

    return [
      {
        label: 'Total Applications',
        value: applications.length,
        description: 'Applications matching current filters',
        filterValue: 'All',
        Icon: FileText,
        iconStyle: 'bg-blue-50 text-blue-700',
        accent: 'from-blue-500 to-blue-600',
      },
      {
        label: 'Under Review',
        value: count(['SUBMITTED', 'UNDER_REVIEW']),
        description: 'Awaiting evaluation',
        filterValue: 'UNDER_REVIEW',
        Icon: Clock,
        iconStyle: 'bg-amber-50 text-amber-700',
        accent: 'from-amber-400 to-amber-500',
      },
      {
        label: 'Shortlisted',
        value: count(['SHORTLISTED']),
        description: 'Promising candidates',
        filterValue: 'SHORTLISTED',
        Icon: UserCheck,
        iconStyle: 'bg-emerald-50 text-emerald-700',
        accent: 'from-emerald-500 to-emerald-600',
      },
      {
        label: 'Interviews',
        value: count([
          'INTERVIEW_SCHEDULED',
          'INTERVIEW_COMPLETED',
        ]),
        description: 'Interview stage',
        filterValue: 'INTERVIEW_SCHEDULED',
        Icon: CalendarDays,
        iconStyle: 'bg-violet-50 text-violet-700',
        accent: 'from-violet-500 to-violet-600',
      },
    ]
  }, [applications])

  const filteredApplications = applications

  const handleStatusChange = async (application, newStatus) => {
    const currentStatus = application.status

    if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
      triggerToast('This status transition is not allowed.')
      return
    }

    setUpdatingId(application.id)

    try {
      const updated = await applicationService.updateApplicationStatus(
        application.id,
        newStatus
      )

      const updatedApplication = {
        ...application,
        ...(updated || {}),
        status: updated?.status || newStatus,
      }

      setApplications((previous) =>
        previous.map((item) =>
          String(item.id) === String(application.id)
            ? updatedApplication
            : item
        )
      )

      setActiveApplication((previous) =>
        previous &&
        String(previous.id) === String(application.id)
          ? updatedApplication
          : previous
      )

      triggerToast(
        `${getCandidateName(application)} updated to "${
          statusLabels[newStatus]
        }".`
      )
    } catch (error) {
      console.error('Failed to update application status:', error)

      triggerToast(
        error.response?.data?.detail ||
          'Unable to update application status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const openModal = (application, tab = 'overview') => {
    setActiveApplication(application)
    setModalTab(tab)
    setNotes([])
    setNoteDraft('')
    setNotesError('')
  }

  const closeModal = () => {
    setActiveApplication(null)
    setModalTab('overview')
    setNotes([])
    setNoteDraft('')
    setNotesError('')
  }

  const handleCompanyChange = (event) => {
    setSelectedCompanyId(event.target.value)
    setSearch('')
    setStatusFilter('All')
    setActiveApplication(null)
  }

  const handleAddNote = async (event) => {
    event.preventDefault()

    const content = noteDraft.trim()

    if (!content || !activeApplication?.id) return

    setSavingNote(true)
    setNotesError('')

    try {
      const response = await applicationService.addInternalRecruiterNote(
        activeApplication.id,
        content
      )

      const createdNote = response?.data || response

      if (createdNote && typeof createdNote === 'object') {
        setNotes((previous) => [createdNote, ...previous])
      } else {
        const refreshed =
          await applicationService.getInternalRecruiterNotes(
            activeApplication.id
          )
        setNotes(getList(refreshed))
      }

      setNoteDraft('')
      triggerToast('Internal recruiter note added.')
    } catch (error) {
      console.error('Failed to add recruiter note:', error)

      setNotesError(
        error.response?.data?.detail ||
          error.response?.data?.content?.[0] ||
          'Unable to save this internal note.'
      )
    } finally {
      setSavingNote(false)
    }
  }

  const getResumeBlob = async (application) => {
    if (!hasResume(application)) {
      throw new Error('No submitted resume is available.')
    }

    const response =
      await applicationService.downloadApplicationResume(application.id)

    const data = response?.data ?? response

    if (data instanceof Blob) {
      return data
    }

    return new Blob([data], {
      type:
        response?.headers?.['content-type'] ||
        'application/octet-stream',
    })
  }

  const downloadResume = async (application) => {
    if (!hasResume(application)) {
      triggerToast('No submitted resume is available.')
      return
    }

    setDownloadingResume(true)

    try {
      const blob = await getResumeBlob(application)
      const objectUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = objectUrl
      link.download = getResumeFilename(application)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.setTimeout(() => {
        window.URL.revokeObjectURL(objectUrl)
      }, 1000)
    } catch (error) {
      console.error('Failed to download submitted resume:', error)

      triggerToast(
        error.response?.data?.detail ||
          error.message ||
          'Unable to download the submitted resume.'
      )
    } finally {
      setDownloadingResume(false)
    }
  }

  const openResume = async (application) => {
    if (!hasResume(application)) {
      triggerToast('No submitted resume is available.')
      return
    }

    setDownloadingResume(true)

    try {
      const blob = await getResumeBlob(application)
      const objectUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = objectUrl
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.setTimeout(() => {
        window.URL.revokeObjectURL(objectUrl)
      }, 60000)
    } catch (error) {
      console.error('Failed to open submitted resume:', error)

      triggerToast(
        error.response?.data?.detail ||
          error.message ||
          'Unable to open the submitted resume.'
      )
    } finally {
      setDownloadingResume(false)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
  }

  const profile = getProfile(activeApplication)

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[70] flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl border border-blue-100 bg-slate-900 px-5 py-3.5 text-sm font-medium text-white shadow-xl">
          <CheckCircle2
            size={18}
            className="shrink-0 text-emerald-400"
          />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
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
                Received applications
              </p>
            </div>
          </div>
        </header>

        {!loadingCompanies && companies.length > 1 && (
          <section className="mb-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Building2 size={20} />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Company
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select which company's applications to manage.
                  </p>
                </div>
              </div>

              <select
                value={selectedCompanyId}
                onChange={handleCompanyChange}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:ml-auto sm:max-w-xs"
              >
                {companies.map((company) => (
                  <option
                    key={getCompanyId(company)}
                    value={getCompanyId(company)}
                  >
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
          </section>
        )}

        {selectedCompany && (
          <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
            <Building2 size={16} />
            <span>Showing applications for</span>
            <span className="font-bold text-slate-800">
              {selectedCompany.name}
            </span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p className="text-sm font-medium text-red-700">
                {errorMessage}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (selectedCompanyId) {
                  const requestId = ++applicationsRequestId.current
                  const filters = {}

                  if (search.trim()) filters.search = search.trim()
                  if (statusFilter !== 'All') {
                    filters.status = statusFilter
                  }

                  setLoadingApplications(true)
                  loadApplications(
                    selectedCompanyId,
                    filters,
                    requestId
                  )
                } else {
                  loadCompanies()
                }
              }}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {loadingCompanies ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-blue-600"
            />
            <p className="mt-4 text-sm font-semibold text-slate-700">
              Loading your company information...
            </p>
          </div>
        ) : companies.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Building2 size={28} />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No company found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              You need to be an active member of a company to view its
              applications.
            </p>
          </div>
        ) : (
          <>
            <section className="mb-9">
              <div className="mb-5">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Application Overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  A snapshot of applications matching your current filters.
                  Click a card to filter.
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

            <section className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Find Applications
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Search candidates or filter by application status.
                  </p>
                </div>

                <SlidersHorizontal
                  size={20}
                  className="text-slate-400"
                />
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
                    placeholder="Search by candidate name, email, or job title..."
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div className="relative flex items-center gap-2">
                  <Filter
                    size={17}
                    className="shrink-0 text-slate-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value)
                    }
                    className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:min-w-[195px]"
                  >
                    {allStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status === 'All'
                          ? 'All Statuses'
                          : statusLabels[status]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {allStatuses.map((status) => {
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
                      {status === 'All'
                        ? 'All Applications'
                        : statusLabels[status]}
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    All Applications
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Review candidates, update stages, or inspect submitted
                    resumes.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600">
                  <Users size={15} />
                  {filteredApplications.length}{' '}
                  {filteredApplications.length === 1 ? 'result' : 'results'}
                </span>
              </div>

              {loadingApplications ? (
                <div className="px-6 py-16 text-center">
                  <RefreshCw
                    size={27}
                    className="mx-auto animate-spin text-blue-600"
                  />
                  <p className="mt-4 text-sm font-medium text-slate-500">
                    Loading applications...
                  </p>
                </div>
              ) : filteredApplications.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {filteredApplications.map((application, index) => {
                    const name = getCandidateName(application)
                    const transitions =
                      allowedTransitions[application.status] || []

                    return (
                      <article
                        key={application.id}
                        className="group p-6 transition-colors duration-200 hover:bg-slate-50/70"
                      >
                        <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                          <div className="flex min-w-0 items-start gap-4">
                            <div
                              className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-slate-50 ${
                                avatarStyles[index % avatarStyles.length]
                              }`}
                            >
                              {getInitials(name)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="text-base font-bold text-slate-900 transition group-hover:text-blue-700">
                                  {name}
                                </h3>

                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ring-1 ${
                                    statusStyles[application.status] ||
                                    'bg-slate-100 text-slate-600 ring-slate-300/30'
                                  }`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                  {statusLabels[application.status] ||
                                    application.status}
                                </span>
                              </div>

                              <p className="mt-1.5 break-all text-sm text-slate-500">
                                {application.applicant_email ||
                                  'Email not available'}
                              </p>

                              <p className="mt-2 text-sm font-semibold text-slate-800">
                                {application.job_title ||
                                  'Job title unavailable'}
                              </p>

                              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5">
                                  <CalendarDays
                                    size={14}
                                    className="text-slate-400"
                                  />
                                  Applied {formatDate(application.applied_at)}
                                </span>

                                {application.submitted_resume_filename && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <FileText
                                      size={14}
                                      className="text-slate-400"
                                    />
                                    {application.submitted_resume_filename}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 xl:border-0 xl:pt-0">
                            <select
                              aria-label={`Change status for ${name}`}
                              value={application.status}
                              disabled={
                                updatingId === application.id ||
                                transitions.length === 0
                              }
                              onChange={(event) =>
                                handleStatusChange(
                                  application,
                                  event.target.value
                                )
                              }
                              className="h-11 min-w-[155px] rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 outline-none transition hover:border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                            >
                              <option value={application.status}>
                                {statusLabels[application.status] ||
                                  application.status}
                              </option>

                              {transitions.map((status) => (
                                <option key={status} value={status}>
                                  {statusLabels[status]}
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
                              disabled={!hasResume(application)}
                              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                            >
                              <FileText size={17} />
                              Resume
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadResume(application)}
                              disabled={
                                !hasResume(application) || downloadingResume
                              }
                              title="Download submitted resume"
                              aria-label={`Download ${name}'s resume`}
                              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Download size={18} />
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              ) : (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Inbox size={28} />
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {applications.length === 0
                      ? 'No applications received yet'
                      : 'No applications found'}
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    {applications.length === 0
                      ? 'Applications submitted by candidates for your company jobs will appear here.'
                      : 'We could not find any applications matching your search. Try changing your search term or active filters.'}
                  </p>

                  {(search || statusFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-5 inline-flex h-11 items-center rounded-xl bg-blue-50 px-5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              )}
            </section>

            <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
              <span>HireHub Recruitment Management</span>
              <span>
                {filteredApplications.length} applications displayed
              </span>
            </div>
          </>
        )}
      </div>

      {activeApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex min-w-0 items-center gap-4">
                {profile?.profile_picture ? (
                  <img
                    src={profile.profile_picture}
                    alt={getCandidateName(activeApplication)}
                    className="h-14 w-14 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                    {getInitials(getCandidateName(activeApplication))}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {getCandidateName(activeApplication)}
                    </h3>

                    <span
                      className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ${
                        statusStyles[activeApplication.status] ||
                        'bg-slate-100 text-slate-600 ring-slate-300/30'
                      }`}
                    >
                      {statusLabels[activeApplication.status] ||
                        activeApplication.status}
                    </span>
                  </div>

                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {activeApplication.job_title}
                  </p>

                  {profile && getLocation(profile) && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={13} />
                      {getLocation(profile)}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto border-b border-slate-100 bg-slate-50/60 px-6 pt-3">
              {[
                { id: 'overview', label: 'Application' },
                { id: 'profile', label: 'Professional Profile' },
                { id: 'resume', label: 'Submitted Resume' },
                { id: 'notes', label: 'Internal Notes' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalTab(tab.id)}
                  className={`shrink-0 rounded-t-xl border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    modalTab === tab.id
                      ? 'border-blue-700 bg-white text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="max-h-[65vh] space-y-6 overflow-y-auto p-6">
              {modalTab === 'overview' ? (
                <>
                  <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-slate-500">Email</span>

                      {activeApplication.applicant_email ? (
                        <a
                          href={`mailto:${activeApplication.applicant_email}`}
                          className="inline-flex items-center gap-1.5 break-all font-semibold text-blue-700 hover:underline"
                        >
                          <Mail size={14} />
                          {activeApplication.applicant_email}
                        </a>
                      ) : (
                        <span className="font-semibold text-slate-800">
                          Not available
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500">Company</span>
                      <span className="text-right font-semibold text-slate-800">
                        {activeApplication.company_name ||
                          selectedCompany?.name ||
                          'Not available'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500">Applied Date</span>
                      <span className="font-semibold text-slate-800">
                        {formatDate(activeApplication.applied_at)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500">Application ID</span>
                      <span className="font-semibold text-slate-800">
                        #{activeApplication.id}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Cover Letter
                    </h4>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {activeApplication.cover_letter?.trim() ||
                        'The candidate did not provide a cover letter.'}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Update Stage
                    </h4>

                    {(allowedTransitions[activeApplication.status] || [])
                      .length > 0 ? (
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {allowedTransitions[activeApplication.status].map(
                          (stage) => (
                            <button
                              key={stage}
                              type="button"
                              disabled={updatingId === activeApplication.id}
                              onClick={() =>
                                handleStatusChange(activeApplication, stage)
                              }
                              className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                            >
                              {updatingId === activeApplication.id ? (
                                <RefreshCw
                                  size={13}
                                  className="animate-spin"
                                />
                              ) : (
                                <Check size={14} />
                              )}
                              {statusLabels[stage]}
                            </button>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-slate-500">
                        This application has reached a final status. No
                        further status changes are available.
                      </p>
                    )}
                  </div>
                </>
              ) : modalTab === 'profile' ? (
                profile ? (
                  <>
                    <section>
                      <SectionHeading
                        icon={User}
                        title="Professional Summary"
                      />
                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                        {profile.professional_summary ||
                          'The candidate has not added a professional summary.'}
                      </p>
                    </section>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                          Experience
                        </p>
                        <p className="mt-1 font-bold text-slate-900">
                          {formatYearsExperience(profile.years_experience)}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                          Location
                        </p>
                        <p className="mt-1 font-bold text-slate-900">
                          {getLocation(profile) || 'Not specified'}
                        </p>
                      </div>
                    </div>

                    <section>
                      <SectionHeading
                        icon={GraduationCap}
                        title="Education"
                      />

                      {profile.education?.length > 0 ? (
                        <div className="space-y-3">
                          {profile.education.map((item, index) => (
                            <div
                              key={item.id || index}
                              className="rounded-xl border border-slate-100 p-4"
                            >
                              <p className="font-semibold text-slate-900">
                                {item.degree ||
                                  item.qualification ||
                                  'Education'}
                              </p>
                              <p className="mt-1 text-sm text-slate-600">
                                {item.institution ||
                                  item.school ||
                                  'Institution not specified'}
                              </p>
                              {(item.field_of_study || item.field) && (
                                <p className="mt-1 text-xs text-slate-500">
                                  {item.field_of_study || item.field}
                                </p>
                              )}
                              {(item.start_date || item.end_date) && (
                                <p className="mt-2 text-xs text-slate-400">
                                  {formatDate(item.start_date)} –{' '}
                                  {item.is_current
                                    ? 'Present'
                                    : formatDate(item.end_date)}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <EmptyDetail>
                          No education information provided.
                        </EmptyDetail>
                      )}
                    </section>

                    <section>
                      <SectionHeading
                        icon={Briefcase}
                        title="Work Experience"
                      />

                      {profile.experience?.length > 0 ? (
                        <div className="space-y-3">
                          {profile.experience.map((item, index) => (
                            <div
                              key={item.id || index}
                              className="rounded-xl border border-slate-100 p-4"
                            >
                              <p className="font-semibold text-slate-900">
                                {item.job_title || item.position || 'Position'}
                              </p>
                              <p className="mt-1 text-sm text-slate-600">
                                {item.company_name ||
                                  item.company ||
                                  'Company not specified'}
                              </p>
                              {item.location && (
                                <p className="mt-1 text-xs text-slate-500">
                                  {item.location}
                                </p>
                              )}
                              {(item.start_date || item.end_date) && (
                                <p className="mt-2 text-xs text-slate-400">
                                  {formatDate(item.start_date)} –{' '}
                                  {item.is_current
                                    ? 'Present'
                                    : formatDate(item.end_date)}
                                </p>
                              )}
                              {item.description && (
                                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <EmptyDetail>
                          No work experience provided.
                        </EmptyDetail>
                      )}
                    </section>

                    <section>
                      <SectionHeading icon={Award} title="Skills" />

                      {profile.skills?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {profile.skills.map((item, index) => {
                            const skillName =
                              item.skill_name ||
                              item.skill?.name ||
                              item.name ||
                              item.skill

                            return skillName ? (
                              <span
                                key={item.id || index}
                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                              >
                                {skillName}
                              </span>
                            ) : null
                          })}
                        </div>
                      ) : (
                        <EmptyDetail>No skills provided.</EmptyDetail>
                      )}
                    </section>

                    <section>
                      <SectionHeading icon={Languages} title="Languages" />

                      {profile.languages?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {profile.languages.map((item, index) => {
                            const languageName =
                              item.language_name ||
                              item.language?.name ||
                              item.name ||
                              item.language

                            return languageName ? (
                              <span
                                key={item.id || index}
                                className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
                              >
                                {languageName}
                                {item.proficiency
                                  ? ` · ${item.proficiency}`
                                  : ''}
                              </span>
                            ) : null
                          })}
                        </div>
                      ) : (
                        <EmptyDetail>No languages provided.</EmptyDetail>
                      )}
                    </section>

                    <section>
                      <SectionHeading icon={Globe} title="Professional Links" />

                      <div className="flex flex-col gap-3">
                        {profile.linkedin_url && (
                          <a
                            href={profile.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 break-all text-sm font-semibold text-blue-700 hover:underline"
                          >
                            <Globe size={16} />
                            LinkedIn Profile
                            <ExternalLink size={13} />
                          </a>
                        )}

                        {profile.portfolio_url && (
                          <a
                            href={profile.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 break-all text-sm font-semibold text-blue-700 hover:underline"
                          >
                            <Globe size={16} />
                            Portfolio Website
                            <ExternalLink size={13} />
                          </a>
                        )}

                        {!profile.linkedin_url && !profile.portfolio_url && (
                          <EmptyDetail>
                            No professional links provided.
                          </EmptyDetail>
                        )}
                      </div>
                    </section>
                  </>
                ) : (
                  <div className="py-10 text-center">
                    <User
                      size={32}
                      className="mx-auto text-slate-300"
                    />
                    <h4 className="mt-3 font-bold text-slate-800">
                      Professional profile unavailable
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      This candidate has not provided a professional profile.
                    </p>
                  </div>
                )
              ) : modalTab === 'resume' ? (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                        <FileText size={21} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold text-slate-900">
                          {getResumeFilename(activeApplication)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Original CV submitted with this application
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!hasResume(activeApplication) || downloadingResume}
                      onClick={() => downloadResume(activeApplication)}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {downloadingResume ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Download size={15} />
                      )}
                      Download CV
                    </button>
                  </div>

                  {hasResume(activeApplication) ? (
                    <button
                      type="button"
                      disabled={downloadingResume}
                      onClick={() => openResume(activeApplication)}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
                    >
                      {downloadingResume ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Eye size={17} />
                      )}
                      Open submitted CV
                    </button>
                  ) : (
                    <p className="text-sm leading-6 text-slate-600">
                      No submitted CV file is attached to this application.
                    </p>
                  )}
                </div>
              ) : (
                <section>
                  <div className="mb-4">
                    <SectionHeading
                      icon={StickyNote}
                      title="Private Recruiter Notes"
                    />
                    <p className="text-xs leading-5 text-slate-500">
                      These notes are for authorized company recruiters and
                      are not visible to the candidate.
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddNote}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <label
                      htmlFor="recruiter-note"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Add an internal note
                    </label>

                    <textarea
                      id="recruiter-note"
                      value={noteDraft}
                      onChange={(event) => setNoteDraft(event.target.value)}
                      rows={4}
                      maxLength={5000}
                      placeholder="Write your evaluation, feedback, or discussion points..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />

                    <div className="mt-3 flex flex-col items-end justify-between gap-2 sm:flex-row sm:items-center">
                      <span className="text-xs text-slate-400">
                        {noteDraft.length}/5000 characters
                      </span>

                      <button
                        type="submit"
                        disabled={!noteDraft.trim() || savingNote}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {savingNote ? (
                          <RefreshCw
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <Send size={15} />
                        )}
                        Save Note
                      </button>
                    </div>
                  </form>

                  {notesError && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {notesError}
                    </div>
                  )}

                  <div className="mt-6">
                    <h4 className="mb-3 text-sm font-bold text-slate-900">
                      Note History
                    </h4>

                    {loadingNotes ? (
                      <div className="py-10 text-center">
                        <RefreshCw
                          size={24}
                          className="mx-auto animate-spin text-blue-600"
                        />
                        <p className="mt-3 text-sm text-slate-500">
                          Loading internal notes...
                        </p>
                      </div>
                    ) : notes.length > 0 ? (
                      <div className="space-y-3">
                        {notes.map((note, index) => (
                          <article
                            key={note.id || index}
                            className="rounded-xl border border-slate-100 bg-white p-4"
                          >
                            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                              <p className="text-sm font-bold text-slate-800">
                                {getNoteAuthor(note)}
                              </p>
                              <p className="text-xs text-slate-400">
                                {formatDateTime(getNoteDate(note))}
                              </p>
                            </div>

                            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                              {note.content || note.note || ''}
                            </p>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                        <StickyNote
                          size={26}
                          className="mx-auto text-slate-300"
                        />
                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          No internal notes yet
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Add a note to keep your recruitment team informed.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
              <button
                type="button"
                onClick={closeModal}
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