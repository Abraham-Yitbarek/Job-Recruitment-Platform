
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  BriefcaseBusiness,
  GraduationCap,
  ArrowLeft,
  Camera,
  Save,
  Code,
  Languages,
  FileText,
} from 'lucide-react'

import profileService from '../../services/profileService'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const API_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin

const initialProfile = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  country: 'Ethiopia',
  city: '',
  years_experience: 0,
  professional_summary: '',
  linkedin_url: '',
  portfolio_url: '',
  profile_picture: null,
}

function getProfilePictureUrl(picture) {
  if (!picture) return ''

  const pictureUrl =
    typeof picture === 'object' ? picture.url : picture

  if (!pictureUrl || typeof pictureUrl !== 'string') {
    return ''
  }

  try {
    return new URL(pictureUrl, API_ORIGIN).href
  } catch {
    return ''
  }
}

function getErrorMessage(error) {
  const data = error.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.error) return data.error

  if (data && typeof data === 'object') {
    const firstError = Object.values(data).flat()[0]

    if (typeof firstError === 'string') return firstError
  }

  return error.message || 'Something went wrong. Please try again.'
}

function ProfilePage() {
  const [profile, setProfile] = useState(initialProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fileInputRef = useRef(null)

  const profilePictureUrl = getProfilePictureUrl(
    profile.profile_picture
  )

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await profileService.getProfile()

        setProfile({
          ...initialProfile,
          ...data,
          years_experience: data.years_experience ?? 0,
        })
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  useEffect(() => {
    setImageFailed(false)
  }, [profilePictureUrl])

  const handleChange = (event) => {
    const { name, value } = event.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))

    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const profileData = {
        first_name: profile.first_name.trim(),
        last_name: profile.last_name.trim(),
        phone: profile.phone,
        country: profile.country,
        city: profile.city,
        years_experience: Number(profile.years_experience) || 0,
        professional_summary: profile.professional_summary,
        linkedin_url: profile.linkedin_url,
        portfolio_url: profile.portfolio_url,
      }

      const updatedProfile =
        await profileService.updateProfile(profileData)

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }))

      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handlePhotoChange = async (event) => {
    const image = event.target.files?.[0]

    if (!image) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(image.type)) {
      setError('Please select a JPG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (image.size > 5 * 1024 * 1024) {
      setError('Your profile photo must be smaller than 5 MB.')
      event.target.value = ''
      return
    }

    try {
      setUploading(true)
      setError('')
      setSuccess('')

      const updatedProfile =
        await profileService.uploadProfilePicture(image)

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }))

      setImageFailed(false)

      setSuccess('Your profile photo has been updated successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />

          <p className="mt-4 text-sm text-slate-500">
            Loading your profile...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">

        {/* Header */}
        <div className="mb-8">
          <Link
            to="/job-seeker/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                My Profile
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your personal information and professional details.
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
              Job Seeker Profile
            </span>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7">

          {/* Profile photo */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Profile Photo
            </h2>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-slate-400">
                {profilePictureUrl && !imageFailed ? (
                  <img
                    key={profilePictureUrl}
                    src={profilePictureUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                    onError={() => setImageFailed(true)}
                  />
                ) : (
                  <User size={42} />
                )}
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Camera size={17} />
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                </button>

                <p className="mt-2 text-xs text-slate-400">
                  JPG, PNG, or WEBP. Maximum size: 5 MB.
                </p>
              </div>
            </div>
          </section>

          {/* Personal information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <User size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Personal Information
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  First Name
                </label>

                <input
                  name="first_name"
                  value={profile.first_name}
                  onChange={handleChange}
                  placeholder="Enter first name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Last Name
                </label>

                <input
                  name="last_name"
                  value={profile.last_name}
                  onChange={handleChange}
                  placeholder="Enter last name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    name="email"
                    type="email"
                    value={profile.email}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500 outline-none"
                  />
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Email changes require a separate verification process.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Professional information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-2.5 text-purple-700">
                <BriefcaseBusiness size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Professional Information
              </h2>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Professional Summary
                </label>

                <textarea
                  name="professional_summary"
                  value={profile.professional_summary}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Describe your experience, skills, achievements, and career goals..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Years of Experience
                </label>

                <input
                  name="years_experience"
                  type="number"
                  min="0"
                  max="32767"
                  value={profile.years_experience}
                  onChange={handleChange}
                  placeholder="e.g. 3"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* Location */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-2.5 text-green-700">
                <MapPin size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Location
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Country
                </label>

                <input
                  name="country"
                  value={profile.country}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City
                </label>

                <input
                  name="city"
                  value={profile.city}
                  onChange={handleChange}
                  placeholder="Enter your city"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* Social links */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700">
                <Globe size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Professional Links
              </h2>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  LinkedIn Profile
                </label>

                <div className="relative">
                  <Globe
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    name="linkedin_url"
                    type="url"
                    value={profile.linkedin_url}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Portfolio Website
                </label>

                <div className="relative">
                  <Globe
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    name="portfolio_url"
                    type="url"
                    value={profile.portfolio_url}
                    onChange={handleChange}
                    placeholder="https://yourportfolio.com"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Education management */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                <GraduationCap size={22} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Education and Qualifications
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add and manage your educational background and qualifications.
                </p>
              </div>
            </div>

            <Link
              to="/job-seeker/education"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Manage Education
            </Link>
          </section>

          {/* Work experience management */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-2.5 text-purple-700">
                <BriefcaseBusiness size={22} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Work Experience
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add and manage your previous and current employment.
                </p>
              </div>
            </div>

            <Link
              to="/job-seeker/experience"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Manage Experience
            </Link>
          </section>

          {/* Skills management */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Code size={22} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Skills
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add your technical and professional skills and proficiency levels.
                </p>
              </div>
            </div>

            <Link
              to="/job-seeker/skills"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Manage Skills
            </Link>
          </section>

          {/* Languages management */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-2.5 text-green-700">
                <Languages size={22} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Languages
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add the languages you speak and your proficiency levels.
                </p>
              </div>
            </div>

            <Link
              to="/job-seeker/languages"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Manage Languages
            </Link>
          </section>

          {/* Resume management */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Resumes and CVs
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Upload, update, download, and manage your resumes. Choose your default CV for job applications.
                </p>
              </div>
            </div>

            <Link
              to="/job-seeker/resumes"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Manage Resumes
            </Link>
          </section>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default ProfilePage