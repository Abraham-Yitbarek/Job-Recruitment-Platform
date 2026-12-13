
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Save,
  Send,
  AlertCircle,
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

  // Store the selected deadline at the end of that calendar day.
  const date = new Date(`${value}T23:59:59`)

  return Number.isNaN(date.getTime()) ? null : date.toISOString()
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
          min_experience_years: String(
            job.min_experience_years ?? 0
          ),
          max_experience_years: String(
            job.max_experience_years ?? ''
          ),
          salary_min: String(job.salary_min ?? ''),
          salary_max: String(job.salary_max ?? ''),
          vacancies: String(job.vacancies ?? 1),
          application_deadline: getDeadlineDate(
            job.application_deadline
          ),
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
    const slug = isEditing && form.slug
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
    if (!form.company) {
      return 'Please select a company.'
    }

    if (!form.category) {
      return 'Please select a job category.'
    }

    if (!form.title.trim()) {
      return 'Job title is required.'
    }

    if (!form.description.trim()) {
      return 'Job description is required.'
    }

    if (!form.requirements.trim()) {
      return 'Job requirements are required.'
    }

    if (!form.country.trim()) {
      return 'Country is required.'
    }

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
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-700" size={34} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">

        <Link
          to="/employer/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            {isEditing ? 'Edit Job Posting' : 'Create New Job'}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Provide the job details below to create your recruitment listing.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form className="space-y-7">

          {/* Company and category */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <Building2 className="text-blue-700" size={22} />
              <h2 className="text-lg font-bold text-slate-900">
                Company and Job Category
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company *
                </label>

                <select
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  disabled={isEditing}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm disabled:bg-slate-100"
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
                  <p className="mt-2 text-xs text-slate-500">
                    Verification: {selectedCompany.verification_status}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Job Category *
                </label>

                <select
                  name="category"
                  value={form.category || ''}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                >
                  <option value="">Select category</option>

                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Basic details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <BriefcaseBusiness className="text-blue-700" size={22} />
              <h2 className="text-lg font-bold text-slate-900">
                Job Information
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Job Title *
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Senior Software Engineer"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Job Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={6}
                  required
                  placeholder="Describe the job and your expectations..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Responsibilities
                </label>

                <textarea
                  name="responsibilities"
                  value={form.responsibilities}
                  onChange={handleChange}
                  rows={5}
                  placeholder="List the main responsibilities..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Requirements *
                </label>

                <textarea
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  rows={5}
                  required
                  placeholder="List the required qualifications and skills..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Employment details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-6 text-lg font-bold text-slate-900">
              Employment Details
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Employment Type *
                </label>

                <select
                  name="employment_type"
                  value={form.employment_type}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                >
                  {employmentTypes.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Experience Level *
                </label>

                <select
                  name="experience_level"
                  value={form.experience_level}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                >
                  {experienceLevels.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Minimum Experience (Years)
                </label>

                <input
                  type="number"
                  min="0"
                  name="min_experience_years"
                  value={form.min_experience_years}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Maximum Experience (Years)
                </label>

                <input
                  type="number"
                  min="0"
                  name="max_experience_years"
                  value={form.max_experience_years}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Number of Vacancies *
                </label>

                <input
                  type="number"
                  min="1"
                  name="vacancies"
                  value={form.vacancies}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Location */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <MapPin className="text-blue-700" size={22} />
              <h2 className="text-lg font-bold text-slate-900">
                Job Location
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Workplace Type
                </label>

                <select
                  name="location_type"
                  value={form.location_type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                >
                  {locationTypes.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Country *
                </label>

                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Region
                </label>

                <input
                  name="region"
                  value={form.region}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City
                </label>

                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Salary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-6 text-lg font-bold text-slate-900">
              Salary Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Minimum Salary
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="salary_min"
                  value={form.salary_min}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Maximum Salary
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="salary_max"
                  value={form.salary_max}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Currency
                </label>

                <input
                  name="salary_currency"
                  value={form.salary_currency}
                  onChange={handleChange}
                  maxLength={3}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Salary Period
                </label>

                <select
                  name="salary_period"
                  value={form.salary_period}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                >
                  {salaryPeriods.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-3 text-sm text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  name="show_salary"
                  checked={form.show_salary}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                Display salary information publicly
              </label>
            </div>
          </section>

          {/* Application deadline */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <CalendarDays className="text-blue-700" size={22} />
              <h2 className="text-lg font-bold text-slate-900">
                Application Deadline
              </h2>
            </div>

            <input
              type="date"
              name="application_deadline"
              value={form.application_deadline}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm sm:max-w-sm"
            />
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              to="/employer/jobs"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="button"
              disabled={saving}
              onClick={event => handleSubmit(event, false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
              Submit for Approval
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default JobFormPage