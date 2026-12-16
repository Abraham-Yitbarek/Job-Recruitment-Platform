
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Save,
  Send,
  AlertCircle,
  FileText,
  Wallet,
  Clock,
  Users,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react'

import jobService from '../../services/jobService'
import companyService from '../../services/companyService'

const initialForm = {
  company: '',
  category: '',
  title: '',
  slug: '',
  description: '',
  responsibilities: '',
  requirements: '',
  location_type: 'ONSITE',
  country: 'Ethiopia',
  region: '',
  city: '',
  employment_type: 'FULL_TIME',
  experience_level: 'ENTRY',
  min_experience_years: '0',
  max_experience_years: '',
  salary_min: '',
  salary_max: '',
  salary_currency: 'ETB',
  salary_period: 'MONTHLY',
  show_salary: false,
  application_deadline: '',
  vacancies: '1',
}

const employmentTypes = [
  ['FULL_TIME', 'Full Time'],
  ['PART_TIME', 'Part Time'],
  ['CONTRACT', 'Contract'],
  ['TEMPORARY', 'Temporary'],
  ['INTERNSHIP', 'Internship'],
  ['FREELANCE', 'Freelance'],
]

const experienceLevels = [
  ['ENTRY', 'Entry Level'],
  ['JUNIOR', 'Junior'],
  ['MID', 'Mid Level'],
  ['SENIOR', 'Senior'],
  ['LEAD', 'Lead'],
  ['EXECUTIVE', 'Executive'],
]

const locationTypes = [
  ['ONSITE', 'On-site'],
  ['REMOTE', 'Remote'],
  ['HYBRID', 'Hybrid'],
]

const salaryPeriods = [
  ['HOURLY', 'Hourly'],
  ['DAILY', 'Daily'],
  ['WEEKLY', 'Weekly'],
  ['MONTHLY', 'Monthly'],
  ['YEARLY', 'Yearly'],
]

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100'

const labelClass = 'mb-2 block text-sm font-semibold text-slate-700'

function getList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

function getErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data?.detail === 'string') {
    return data.detail
  }

  if (data && typeof data === 'object') {
    const messages = Object.entries(data).flatMap(([field, value]) => {
      const values = Array.isArray(value) ? value : [value]

      return values.map(item =>
        typeof item === 'string'
          ? `${field}: ${item}`
          : `${field}: ${JSON.stringify(item)}`
      )
    })

    if (messages.length) return messages.join(' ')
  }

  return error?.message || 'Something went wrong. Please try again.'
}

function createSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function getDeadlineDate(value) {
  if (!value) return ''
  return value.includes('T') ? value.slice(0, 10) : value
}

function getDeadlineDateTime(value) {
  if (!value) return null

  const date = new Date(`${value}T23:59:59`)

  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function SectionHeader({ icon: Icon, title, description, number }) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
        <Icon size={22} strokeWidth={1.9} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h2>

          {number && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
              {number}
            </span>
          )}
        </div>

        {description && (
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}

function Field({ label, required, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}

      {hint && (
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {hint}
        </p>
      )}
    </div>
  )
}

function JobFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()

  const isEditing = Boolean(id)

  const [form, setForm] = useState(initialForm)
  const [companies, setCompanies] = useState([])
  const [categories, setCategories] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadInitialData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [companyResponse, categoryResponse] = await Promise.all([
        companyService.getCompanies(),
        jobService.getCategories(),
      ])

      const companyList = getList(companyResponse)
      const categoryList = getList(categoryResponse)

      setCompanies(companyList)
      setCategories(categoryList)

      if (isEditing) {
        const job = await jobService.getJob(id)

        setForm({
          ...initialForm,
          ...job,
          company: job.company || '',
          category: job.category || '',
          slug: job.slug || '',
          min_experience_years: String(job.min_experience_years ?? 0),
          max_experience_years: String(job.max_experience_years ?? ''),
          salary_min: String(job.salary_min ?? ''),
          salary_max: String(job.salary_max ?? ''),
          vacancies: String(job.vacancies ?? 1),
          application_deadline: getDeadlineDate(job.application_deadline),
        })
      } else {
        const verifiedCompany = companyList.find(
          company => company.verification_status === 'VERIFIED'
        )

        if (verifiedCompany) {
          setForm(previous => ({
            ...previous,
            company: verifiedCompany.id,
          }))
        }
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [id, isEditing])

  useEffect(() => {
    loadInitialData()
  }, [loadInitialData])

  const handleChange = event => {
    const { name, value, type, checked } = event.target

    setForm(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const buildPayload = () => {
    const slug =
      isEditing && form.slug
        ? form.slug
        : `${createSlug(form.title)}-${Date.now().toString(36)}`

    return {
      ...form,
      company: form.company,
      category: form.category,
      slug,
      min_experience_years: Number(form.min_experience_years || 0),
      max_experience_years: form.max_experience_years
        ? Number(form.max_experience_years)
        : null,
      salary_min: form.salary_min ? Number(form.salary_min) : null,
      salary_max: form.salary_max ? Number(form.salary_max) : null,
      vacancies: Number(form.vacancies || 1),
      application_deadline: getDeadlineDateTime(
        form.application_deadline
      ),
    }
  }

  const validateForm = () => {
    if (!form.company) return 'Please select a company.'
    if (!form.category) return 'Please select a job category.'
    if (!form.title.trim()) return 'Job title is required.'
    if (!form.description.trim()) return 'Job description is required.'
    if (!form.requirements.trim()) return 'Job requirements are required.'
    if (!form.country.trim()) return 'Country is required.'

    if (
      form.max_experience_years &&
      Number(form.max_experience_years) <
        Number(form.min_experience_years || 0)
    ) {
      return 'Maximum experience cannot be less than minimum experience.'
    }

    if (
      form.salary_min &&
      form.salary_max &&
      Number(form.salary_max) < Number(form.salary_min)
    ) {
      return 'Maximum salary cannot be less than minimum salary.'
    }

    if (Number(form.vacancies) < 1) {
      return 'At least one vacancy is required.'
    }

    if (
      form.application_deadline &&
      !getDeadlineDateTime(form.application_deadline)
    ) {
      return 'Please enter a valid application deadline.'
    }

    return ''
  }

  const handleSubmit = async (event, submitForApproval = false) => {
    event.preventDefault()
    setError('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    const selectedCompany = companies.find(
      company => String(company.id) === String(form.company)
    )

    if (
      !selectedCompany ||
      selectedCompany.verification_status !== 'VERIFIED'
    ) {
      setError(
        'Your company must be verified before creating or submitting a job.'
      )
      return
    }

    setSaving(true)

    try {
      const payload = buildPayload()
      let savedJob

      if (isEditing) {
        savedJob = await jobService.updateJob(id, payload)
      } else {
        savedJob = await jobService.createJob(payload)
      }

      if (submitForApproval) {
        await jobService.submitJob(savedJob.id)
      }

      navigate('/employer/jobs', {
        state: {
          message: submitForApproval
            ? 'Job submitted for administrator approval.'
            : 'Job saved successfully.',
        },
      })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const selectedCompany = companies.find(
    company => String(company.id) === String(form.company)
  )

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fc]">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-10 py-8 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <Loader2 className="animate-spin text-blue-700" size={30} />
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Loading job form...
          </p>
          <p className="text-xs text-slate-400">
            Preparing your job workspace
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">

        {/* Page heading */}
        <header className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1">
            <Sparkles size={13} className="text-blue-700" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Job Workspace
            </span>
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
                {isEditing ? 'Edit Job Posting' : 'Create New Job'}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                {isEditing
                  ? 'Update your job details and keep your recruitment listing accurate.'
                  : 'Create a professional job listing and connect your company with qualified candidates.'}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm sm:self-auto">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <FileText size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {isEditing ? 'Editing job' : 'New job draft'}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {isEditing ? 'Update your listing' : 'Create a new listing'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Company verification */}
        {selectedCompany && (
          <section className="relative mb-7 overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
            <div className="absolute inset-y-0 left-0 w-1 bg-emerald-500" />

            <div className="flex flex-col justify-between gap-4 p-5 pl-6 sm:flex-row sm:items-center sm:p-6 sm:pl-7">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-900">
                      {selectedCompany.name}
                    </h2>

                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-600/20">
                      <CheckCircle2 size={12} />
                      Verified
                    </span>
                  </div>

                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    Your company is verified and eligible to submit job postings for approval.
                  </p>
                </div>
              </div>

              <span className="text-xs font-semibold text-emerald-700">
                Verification: {selectedCompany.verification_status}
              </span>
            </div>
          </section>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-7 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600">
              <AlertCircle size={19} />
            </div>
            <div>
              <p className="text-sm font-bold text-red-800">
                Unable to complete this action
              </p>
              <p className="mt-1 text-sm leading-6 text-red-700">
                {error}
              </p>
            </div>
          </div>
        )}

        <form className="space-y-6">

          {/* Company and category */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7">
            <SectionHeader
              icon={Building2}
              title="Company and Job Category"
              description="Choose the verified company and category for this position."
              number="01"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Company" required>
                <select
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  disabled={isEditing}
                  required
                  className={inputClass}
                >
                  <option value="">Select company</option>
                  {companies.map(company => (
                    <option
                      key={company.id}
                      value={company.id}
                      disabled={company.verification_status !== 'VERIFIED'}
                    >
                      {company.name}
                      {company.verification_status !== 'VERIFIED'
                        ? ' (Not verified)'
                        : ''}
                    </option>
                  ))}
                </select>

                {selectedCompany && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
                    <CheckCircle2 size={13} />
                    Verified company
                  </p>
                )}
              </Field>

              <Field label="Job Category" required>
                <select
                  name="category"
                  value={form.category || ''}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          {/* Basic details */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7">
            <SectionHeader
              icon={FileText}
              title="Job Information"
              description="Give candidates a clear understanding of the role and its expectations."
              number="02"
            />

            <div className="space-y-5">
              <Field label="Job Title" required>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Senior Software Engineer"
                  required
                  className={inputClass}
                />
              </Field>

              <Field
                label="Job Description"
                required
                hint="Explain the purpose of the role and what the successful candidate will do."
              >
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={6}
                  required
                  placeholder="Describe the job and your expectations..."
                  className={`${inputClass} resize-y`}
                />
              </Field>

              <Field
                label="Responsibilities"
                hint="List the main duties and responsibilities associated with this position."
              >
                <textarea
                  name="responsibilities"
                  value={form.responsibilities}
                  onChange={handleChange}
                  rows={5}
                  placeholder="List the main responsibilities..."
                  className={`${inputClass} resize-y`}
                />
              </Field>

              <Field label="Requirements" required>
                <textarea
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  rows={5}
                  required
                  placeholder="List the required qualifications and skills..."
                  className={`${inputClass} resize-y`}
                />
              </Field>
            </div>
          </section>

          {/* Employment details */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7">
            <SectionHeader
              icon={Clock}
              title="Employment Details"
              description="Define the employment arrangement and experience expected."
              number="03"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Employment Type" required>
                <select
                  name="employment_type"
                  value={form.employment_type}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  {employmentTypes.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Experience Level" required>
                <select
                  name="experience_level"
                  value={form.experience_level}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  {experienceLevels.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Minimum Experience (Years)">
                <input
                  type="number"
                  min="0"
                  name="min_experience_years"
                  value={form.min_experience_years}
                  onChange={handleChange}
                  className={inputClass}
                />
              </Field>

              <Field label="Maximum Experience (Years)">
                <input
                  type="number"
                  min="0"
                  name="max_experience_years"
                  value={form.max_experience_years}
                  onChange={handleChange}
                  placeholder="No maximum"
                  className={inputClass}
                />
              </Field>

              <Field label="Number of Vacancies" required>
                <div className="relative">
                  <Users
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    min="1"
                    name="vacancies"
                    value={form.vacancies}
                    onChange={handleChange}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </Field>
            </div>
          </section>

          {/* Location */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7">
            <SectionHeader
              icon={MapPin}
              title="Job Location"
              description="Tell candidates where the role is based and how they will work."
              number="04"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Workplace Type">
                <select
                  name="location_type"
                  value={form.location_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {locationTypes.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Country" required>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Region">
                <input
                  name="region"
                  value={form.region}
                  onChange={handleChange}
                  placeholder="e.g. Oromia"
                  className={inputClass}
                />
              </Field>

              <Field label="City">
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Addis Ababa"
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          {/* Salary */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7">
            <SectionHeader
              icon={Wallet}
              title="Salary Information"
              description="Set the compensation range and decide whether it is visible to candidates."
              number="05"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Minimum Salary">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="salary_min"
                  value={form.salary_min}
                  onChange={handleChange}
                  placeholder="e.g. 15000"
                  className={inputClass}
                />
              </Field>

              <Field label="Maximum Salary">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="salary_max"
                  value={form.salary_max}
                  onChange={handleChange}
                  placeholder="e.g. 25000"
                  className={inputClass}
                />
              </Field>

              <Field label="Currency">
                <input
                  name="salary_currency"
                  value={form.salary_currency}
                  onChange={handleChange}
                  maxLength={3}
                  placeholder="ETB"
                  className={inputClass}
                />
              </Field>

              <Field label="Salary Period">
                <select
                  name="salary_period"
                  value={form.salary_period}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {salaryPeriods.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <label className="group flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50 sm:col-span-2">
                <input
                  type="checkbox"
                  name="show_salary"
                  checked={form.show_salary}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Display salary information publicly
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    Allow candidates to see the salary range on your job listing.
                  </span>
                </span>
              </label>
            </div>
          </section>

          {/* Deadline */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7">
            <SectionHeader
              icon={CalendarDays}
              title="Application Deadline"
              description="Set the final date candidates can submit their applications."
              number="06"
            />

            <Field
              label="Last Date to Apply"
              hint="Applications will be accepted until the end of the selected date."
            >
              <input
                type="date"
                name="application_deadline"
                value={form.application_deadline}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className={`${inputClass} sm:max-w-sm`}
              />
            </Field>
          </section>

          {/* Form actions */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="p-5 sm:p-7">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <BriefcaseBusiness size={21} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Ready to save your job?
                    </h3>
                    <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">
                      Save it as a draft and continue later, or submit it for administrator approval.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap">
                  <Link
                    to="/employer/jobs"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <ArrowLeft size={16} />
                    Cancel
                  </Link>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={event => handleSubmit(event, false)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    Save Draft
                  </button>

                  <button
                    type="button"
                    disabled={
                      saving ||
                      selectedCompany?.verification_status !== 'VERIFIED'
                    }
                    onClick={event => handleSubmit(event, true)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Send size={17} />
                    )}
                    Submit for Approval
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <span>HireHub Employer Workspace</span>
              <span>Fields marked with * are required.</span>
            </div>
          </section>
        </form>
      </div>
    </div>
  )
}

export default JobFormPage