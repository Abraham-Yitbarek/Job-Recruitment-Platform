
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import profileService from '../../services/profileService'

const PROFICIENCY_LEVELS = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
  { value: 'EXPERT', label: 'Expert' },
]

const EMPTY_FORM = {
  skill: '',
  proficiency: 'BEGINNER',
  years_experience: 0,
}

const getErrorMessage = (error) => {
  const data = error.response?.data

  if (!data) {
    return 'Something went wrong. Please try again.'
  }

  if (typeof data === 'string') return data
  if (data.detail) return data.detail

  const firstError = Object.values(data).flat()[0]

  return typeof firstError === 'string'
    ? firstError
    : 'Please check your information and try again.'
}

const SkillsPage = () => {
  const [skills, setSkills] = useState([])
  const [catalog, setCatalog] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [userSkills, skillCatalog] = await Promise.all([
        profileService.getSkills(),
        profileService.getSkillCatalog(),
      ])

      setSkills(Array.isArray(userSkills) ? userSkills : userSkills.results || [])
      setCatalog(
        Array.isArray(skillCatalog)
          ? skillCatalog
          : skillCatalog.results || [],
      )
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const openAddForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const openEditForm = (skill) => {
    setEditingId(skill.id)
    setForm({
      skill: String(skill.skill),
      proficiency: skill.proficiency,
      years_experience: skill.years_experience ?? 0,
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.skill) {
      setError('Please select a skill.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      skill: form.skill,
      proficiency: form.proficiency,
      years_experience: Number(form.years_experience),
    }

    try {
      if (editingId) {
        await profileService.updateSkill(editingId, payload)
        setSuccess('Skill updated successfully.')
      } else {
        await profileService.addSkill(payload)
        setSuccess('Skill added successfully.')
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
      'Are you sure you want to remove this skill from your profile?',
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')
    setSuccess('')

    try {
      await profileService.deleteSkill(id)
      setSkills((previous) => previous.filter((skill) => skill.id !== id))
      setSuccess('Skill removed successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const availableSkills = catalog.filter(
    (catalogSkill) =>
      !skills.some(
        (userSkill) =>
          userSkill.skill === catalogSkill.id &&
          userSkill.id !== editingId,
      ),
  )

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/job-seeker/profile"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Award size={25} />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                My Skills
              </h1>
            </div>

            <p className="text-sm text-slate-500">
              Showcase your professional skills and expertise.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            disabled={availableSkills.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Skill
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

        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {showForm && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Skill' : 'Add a New Skill'}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="skill"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Skill
                </label>

                <select
                  id="skill"
                  name="skill"
                  value={form.skill}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingId)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                >
                  <option value="">Select a skill</option>

                  {catalog.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proficiency"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Proficiency Level
                  </label>

                  <select
                    id="proficiency"
                    name="proficiency"
                    value={form.proficiency}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {PROFICIENCY_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="years_experience"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Years of Experience
                  </label>

                  <input
                    id="years_experience"
                    name="years_experience"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={form.years_experience}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && <Loader2 size={17} className="animate-spin" />}
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Skill'
                      : 'Save Skill'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="font-bold text-slate-900">
              Your Professional Skills
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {skills.length} {skills.length === 1 ? 'skill' : 'skills'} added
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
              <Loader2 size={22} className="animate-spin" />
              <span className="text-sm">Loading your skills...</span>
            </div>
          ) : skills.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Award size={42} className="mx-auto mb-4 text-slate-300" />

              <h3 className="font-semibold text-slate-800">
                No skills added yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Add your professional skills to strengthen your profile.
              </p>

              {catalog.length === 0 && (
                <p className="mt-3 text-xs text-slate-400">
                  No skills are currently available in the catalogue.
                </p>
              )}

              <button
                type="button"
                onClick={openAddForm}
                disabled={catalog.length === 0}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus size={18} />
                Add Your First Skill
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {skill.skill_name || 'Skill'}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        {PROFICIENCY_LEVELS.find(
                          (level) => level.value === skill.proficiency,
                        )?.label || skill.proficiency}
                      </span>

                      <span className="text-xs text-slate-500">
                        {skill.years_experience}{' '}
                        {Number(skill.years_experience) === 1
                          ? 'year'
                          : 'years'}{' '}
                        experience
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(skill)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(skill.id)}
                      disabled={deletingId === skill.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === skill.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SkillsPage