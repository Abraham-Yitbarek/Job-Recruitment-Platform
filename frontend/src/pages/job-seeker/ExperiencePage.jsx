
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import profileService from '../../services/profileService'

const emptyForm = {
  company_name: '',
  job_title: '',
  employment_type: '',
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
}

const employmentTypes = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'TEMPORARY', label: 'Temporary' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'FREELANCE', label: 'Freelance' },
]

const getErrorMessage = (error) => {
  const data = error.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.message) return data.message

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(', ')
          : String(messages)

        return `${field.replaceAll('_', ' ')}: ${message}`
      })
      .join(' | ')
  }

  return 'Something went wrong. Please try again.'
}

const formatDate = (date) => {
  if (!date) return ''

  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  })
}

const getEmploymentLabel = (value) =>
  employmentTypes.find((type) => type.value === value)?.label || value

function ExperiencePage() {
  const [experiences, setExperiences] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const loadExperiences = async () => {
    try {
      setError('')
      const response = await profileService.getExperience()

      const records = Array.isArray(response)
        ? response
        : response.results || []

      setExperiences(records)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExperiences()
  }, [])

  const openAddForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setError('')
    setSuccess('')
    setIsFormOpen(true)
  }

  const openEditForm = (record) => {
    setEditingId(record.id)
    setFormData({
      company_name: record.company_name || '',
      job_title: record.job_title || '',
      employment_type: record.employment_type || '',
      location: record.location || '',
      start_date: record.start_date || '',
      end_date: record.end_date || '',
      is_current: record.is_current || false,
      description: record.description || '',
    })
    setError('')
    setSuccess('')
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setFormData(emptyForm)
    setError('')
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'is_current' && checked ? { end_date: '' } : {}),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      formData.end_date &&
      formData.end_date < formData.start_date
    ) {
      setError('End date cannot be earlier than start date.')
      return
    }

    const payload = {
      ...formData,
      end_date: formData.is_current
        ? null
        : formData.end_date || null,
    }

    try {
      setSaving(true)

      if (editingId) {
        await profileService.updateExperience(editingId, payload)
      } else {
        await profileService.addExperience(payload)
      }

      const message = editingId
        ? 'Work experience updated successfully.'
        : 'Work experience added successfully.'

      closeForm()
      await loadExperiences()
      setSuccess(message)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this work experience?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      setDeletingId(id)
      await profileService.deleteExperience(id)

      setExperiences((previous) =>
        previous.filter((record) => record.id !== id)
      )

      setSuccess('Work experience deleted successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100'

  const labelClass =
    'mb-2 block text-sm font-medium text-gray-700'

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/job-seeker/profile"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Work Experience
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Add and manage your employment history and professional experience.
            </p>
          </div>

          {!isFormOpen && (
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Experience
            </button>
          )}
        </div>

        {error && !isFormOpen && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {isFormOpen && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId ? 'Edit Experience' : 'Add Experience'}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter your employment details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="job_title"
                    value={formData.job_title}
                    onChange={handleChange}
                    maxLength={255}
                    placeholder="e.g. Software Developer"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    maxLength={255}
                    placeholder="Company or organization"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Employment Type</label>
                  <select
                    name="employment_type"
                    value={formData.employment_type}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select employment type</option>
                    {employmentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    maxLength={255}
                    placeholder="e.g. Addis Ababa, Ethiopia"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>End Date</label>
                  <input
                    type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleChange}
                    disabled={formData.is_current}
                    className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100`}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="is_current"
                  checked={formData.is_current}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                I currently work here
              </label>

              <div>
                <label className={labelClass}>Job Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Describe your responsibilities, achievements, and contributions..."
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <Loader2 size={17} className="animate-spin" />}
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Experience'
                      : 'Save Experience'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center rounded-xl border border-gray-200 bg-white py-16">
            <Loader2 size={30} className="animate-spin text-blue-600" />
          </div>
        ) : experiences.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <BriefcaseBusiness size={28} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              No work experience added yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Add your employment history to help employers understand your professional background.
            </p>

            {!isFormOpen && (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={18} />
                Add Your First Experience
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {experiences.map((record) => (
              <article
                key={record.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-4">
                    <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 sm:flex">
                      <BriefcaseBusiness size={24} />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-gray-900">
                        {record.job_title}
                      </h2>

                      <p className="mt-1 font-medium text-gray-700">
                        {record.company_name}
                      </p>

                      {record.employment_type && (
                        <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                          {getEmploymentLabel(record.employment_type)}
                        </span>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={15} />
                          {formatDate(record.start_date)}
                          {' – '}
                          {record.is_current
                            ? 'Present'
                            : formatDate(record.end_date) || 'End date not specified'}
                        </span>

                        {record.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={15} />
                            {record.location}
                          </span>
                        )}
                      </div>

                      {record.is_current && (
                        <span className="mt-3 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                          Currently working here
                        </span>
                      )}

                      {record.description && (
                        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-gray-600">
                          {record.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:self-start">
                    <button
                      type="button"
                      onClick={() => openEditForm(record)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(record.id)}
                      disabled={deletingId === record.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === record.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ExperiencePage