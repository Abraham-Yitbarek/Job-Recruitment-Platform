
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Download,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import resumeService from '../../services/resumeService'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const emptyForm = {
  title: '',
  is_default: false,
}

const getErrorMessage = (error) => {
  const data = error.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.message) return data.message

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.map((item) =>
              typeof item === 'string' ? item : JSON.stringify(item)
            ).join(', ')
          : typeof messages === 'object'
            ? JSON.stringify(messages)
            : String(messages)

        return `${field.replaceAll('_', ' ')}: ${message}`
      })
      .join(' | ')
  }

  return 'Something went wrong. Please try again.'
}

const formatFileSize = (bytes) => {
  if (!bytes) return 'Unknown size'
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function ResumesPage() {
  const fileInputRef = useRef(null)

  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [defaultingId, setDefaultingId] = useState(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingResume, setEditingResume] = useState(null)

  const [formData, setFormData] = useState(emptyForm)
  const [selectedFile, setSelectedFile] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadResumes = async () => {
    try {
      setError('')

      const response = await resumeService.getResumes()

      const records = Array.isArray(response)
        ? response
        : response.results || []

      setResumes(records)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadResumes()
  }, [])

  const resetForm = () => {
    setFormData(emptyForm)
    setSelectedFile(null)
    setEditingResume(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setIsFormOpen(false)
  }

  const openAddForm = () => {
    setEditingResume(null)
    setFormData(emptyForm)
    setSelectedFile(null)
    setError('')
    setSuccess('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setIsFormOpen(true)
  }

  const handleEdit = (resume) => {
    setEditingResume(resume)
    setFormData({
      title: resume.title || '',
      is_default: resume.is_default || false,
    })
    setSelectedFile(null)
    setError('')
    setSuccess('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setIsFormOpen(true)
  }

  const closeForm = () => {
    resetForm()
    setError('')
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      setSelectedFile(null)
      return
    }

    setError('')

    const extension = file.name.split('.').pop()?.toLowerCase()

    if (!['pdf', 'docx'].includes(extension)) {
      setError('Please select a PDF or DOCX file.')
      event.target.value = ''
      setSelectedFile(null)
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('File size must not exceed 5 MB.')
      event.target.value = ''
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!formData.title.trim()) {
      setError('Please enter a resume title.')
      return
    }

    if (!editingResume && !selectedFile) {
      setError('Please select a resume file to upload.')
      return
    }

    const payload = new FormData()
    payload.append('title', formData.title.trim())
    payload.append('is_default', String(formData.is_default))

    if (selectedFile) {
      payload.append('file', selectedFile)
    }

    try {
      setSaving(true)

      if (editingResume) {
        await resumeService.updateResume(editingResume.id, payload)
      } else {
        await resumeService.uploadResume(payload)
      }

      const message = editingResume
        ? 'Resume updated successfully.'
        : 'Resume uploaded successfully.'

      resetForm()
      await loadResumes()
      setSuccess(message)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resume.title}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      setDeletingId(resume.id)

      await resumeService.deleteResume(resume.id)

      setResumes((previous) =>
        previous.filter((item) => item.id !== resume.id)
      )

      setSuccess('Resume deleted successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const handleSetDefault = async (resume) => {
    setError('')
    setSuccess('')

    try {
      setDefaultingId(resume.id)

      const payload = new FormData()
      payload.append('title', resume.title)
      payload.append('is_default', 'true')

      await resumeService.updateResume(resume.id, payload)

      await loadResumes()
      setSuccess('Default resume updated successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDefaultingId(null)
    }
  }

  const handleDownload = async (resume) => {
    setError('')

    try {
      setDownloadingId(resume.id)

      const blob = await resumeService.downloadResume(resume.id)
      const url = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = resume.original_filename || `${resume.title}.pdf`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDownloadingId(null)
    }
  }

  const handleView = (resume) => {
    if (!resume.file_url) {
      setError('Preview is not available for this resume.')
      return
    }

    window.open(resume.file_url, '_blank', 'noopener,noreferrer')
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
              Resume Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Upload and manage your resumes to use when applying for jobs.
            </p>
          </div>

          {!isFormOpen && (
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Upload Resume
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
                  {editingResume ? 'Edit Resume' : 'Upload Resume'}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingResume
                    ? 'Update your resume details or replace the file.'
                    : 'Add a resume to your HireHub profile.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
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
              <div>
                <label className={labelClass}>
                  Resume Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      title: event.target.value,
                    }))
                  }
                  maxLength={255}
                  placeholder="e.g. Software Developer Resume"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Resume File {!editingResume && (
                    <span className="text-red-500">*</span>
                  )}
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50/50">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Upload size={23} />
                  </div>

                  <span className="text-sm font-semibold text-gray-800">
                    {selectedFile
                      ? selectedFile.name
                      : 'Click to select your resume'}
                  </span>

                  <span className="mt-2 text-xs text-gray-500">
                    PDF or DOCX · Maximum file size 5 MB
                  </span>

                  {selectedFile && (
                    <span className="mt-2 text-xs font-medium text-blue-700">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {editingResume && (
                  <p className="mt-2 text-xs text-gray-500">
                    Leave the file empty to keep your current resume.
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={formData.is_default}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      is_default: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Set this as my default resume
              </label>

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
                  {saving && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  {saving
                    ? 'Saving...'
                    : editingResume
                      ? 'Update Resume'
                      : 'Upload Resume'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center rounded-xl border border-gray-200 bg-white py-16">
            <Loader2 size={30} className="animate-spin text-blue-600" />
          </div>
        ) : resumes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <FileText size={28} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              No resumes uploaded yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Upload your resume to make applying for jobs easier and help employers review your qualifications.
            </p>

            {!isFormOpen && (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={18} />
                Upload Your First Resume
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {resumes.map((resume) => (
              <article
                key={resume.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex min-w-0 gap-4">
                    <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 sm:flex">
                      <FileText size={24} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-lg font-semibold text-gray-900">
                          {resume.title}
                        </h2>

                        {resume.is_default && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                            <Star size={12} />
                            Default
                          </span>
                        )}
                      </div>

                      <p className="mt-1 break-all text-sm font-medium text-gray-700">
                        {resume.original_filename || 'Resume file'}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                        <span>
                          {resume.file_type || 'Document'}
                        </span>
                        <span>
                          {formatFileSize(resume.file_size)}
                        </span>
                        <span>
                          Uploaded {formatDate(resume.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:self-start">
                    {resume.file_url && (
                      <button
                        type="button"
                        onClick={() => handleView(resume)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDownload(resume)}
                      disabled={downloadingId === resume.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                    >
                      {downloadingId === resume.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Download size={15} />
                      )}
                      Download
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(resume)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    {!resume.is_default && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(resume)}
                        disabled={defaultingId === resume.id}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                      >
                        {defaultingId === resume.id ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Star size={15} />
                        )}
                        Set Default
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(resume)}
                      disabled={deletingId === resume.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === resume.id ? (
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

        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <FileText size={21} />
            </div>

            <div>
              <h3 className="text-base font-semibold text-gray-900">
                Resume Guidelines
              </h3>

              <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-600">
                <li>Upload your resume in PDF or DOCX format.</li>
                <li>Each resume must be no larger than 5 MB.</li>
                <li>Keep your contact information and professional experience up to date.</li>
                <li>Choose a default resume to make future job applications easier.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResumesPage