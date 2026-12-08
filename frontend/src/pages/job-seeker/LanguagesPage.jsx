
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Languages,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import profileService from '../../services/profileService'

const PROFICIENCY_LEVELS = [
  { value: 'BASIC', label: 'Basic' },
  { value: 'CONVERSATIONAL', label: 'Conversational' },
  { value: 'PROFESSIONAL', label: 'Professional' },
  { value: 'FLUENT', label: 'Fluent' },
  { value: 'NATIVE', label: 'Native' },
]

const EMPTY_FORM = {
  language: '',
  proficiency: 'PROFESSIONAL',
}

function LanguagesPage() {
  const [languages, setLanguages] = useState([])
  const [catalog, setCatalog] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [languageResponse, catalogResponse] = await Promise.all([
        profileService.getLanguages(),
        profileService.getLanguageCatalog(),
      ])

      setLanguages(
        Array.isArray(languageResponse)
          ? languageResponse
          : languageResponse.results || []
      )

      setCatalog(
        Array.isArray(catalogResponse)
          ? catalogResponse
          : catalogResponse.results || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to load your languages. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(EMPTY_FORM)
  }

  const openAddForm = () => {
    setError('')
    setSuccess('')
    setEditingId(null)
    setFormData(EMPTY_FORM)
    setShowForm(true)
  }

  const openEditForm = (item) => {
    setError('')
    setSuccess('')
    setEditingId(item.id)
    setFormData({
      language: String(item.language),
      proficiency: item.proficiency,
    })
    setShowForm(true)
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const getErrorMessage = (err) => {
    const data = err.response?.data

    if (typeof data?.detail === 'string') {
      return data.detail
    }

    if (data && typeof data === 'object') {
      const firstError = Object.values(data).flat()[0]

      if (typeof firstError === 'string') {
        return firstError
      }
    }

    return 'Something went wrong. Please try again.'
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.language) {
      setError('Please select a language.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingId) {
        await profileService.updateLanguage(editingId, formData)
        setSuccess('Language updated successfully.')
      } else {
        await profileService.addLanguage(formData)
        setSuccess('Language added successfully.')
      }

      closeForm()
      await loadData()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to remove this language from your profile?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await profileService.deleteLanguage(id)
      setSuccess('Language removed successfully.')
      await loadData()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const availableLanguages = catalog.filter((item) => {
    const alreadyAdded = languages.some(
      (language) => String(language.language) === String(item.id)
    )

    return !alreadyAdded
  })

  const getProficiencyLabel = (value) => {
    return (
      PROFICIENCY_LEVELS.find((level) => level.value === value)?.label ||
      value
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/job-seeker/profile"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Languages size={24} />
              </div>

              <h1 className="text-2xl font-bold text-gray-900">
                Languages
              </h1>
            </div>

            <p className="text-sm text-gray-500">
              Add the languages you speak and indicate your proficiency.
            </p>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={openAddForm}
              disabled={availableLanguages.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Add Language
            </button>
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {showForm && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingId ? 'Edit Language' : 'Add Language'}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="language"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Language
                </label>

                <select
                  id="language"
                  name="language"
                  value={formData.language}
                  onChange={handleChange}
                  disabled={Boolean(editingId)}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:bg-gray-100"
                >
                  <option value="">Select a language</option>

                  {(editingId
                    ? catalog.filter(
                        (item) =>
                          String(item.id) === String(formData.language)
                      )
                    : availableLanguages
                  ).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="proficiency"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Proficiency
                </label>

                <select
                  id="proficiency"
                  name="proficiency"
                  value={formData.proficiency}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                >
                  {PROFICIENCY_LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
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
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    editingId ? 'Save Changes' : 'Add Language'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="font-semibold text-gray-900">
              My Languages ({languages.length})
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500">
              <Loader2 size={20} className="animate-spin" />
              Loading languages...
            </div>
          ) : languages.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Languages
                size={42}
                className="mx-auto mb-4 text-gray-300"
              />

              <h3 className="mb-2 font-semibold text-gray-900">
                No languages added yet
              </h3>

              <p className="mb-5 text-sm text-gray-500">
                Add the languages you speak to strengthen your profile.
              </p>

              <button
                type="button"
                onClick={openAddForm}
                disabled={availableLanguages.length === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={18} />
                Add Your First Language
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {languages.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {item.language_name ||
                        catalog.find(
                          (language) =>
                            String(language.id) === String(item.language)
                        )?.name ||
                        'Language'}
                    </h3>

                    <span className="mt-2 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                      {getProficiencyLabel(item.proficiency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {languages.length > 0 && availableLanguages.length === 0 && (
          <p className="mt-4 text-center text-sm text-gray-500">
            You have added all available languages.
          </p>
        )}
      </div>
    </div>
  )
}

export default LanguagesPage