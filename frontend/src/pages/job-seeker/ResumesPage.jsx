
import { useEffect, useRef, useState } from 'react'
import {
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  Star,
  StarOff,
  RefreshCw,
  X,
  File,
  AlertCircle,
  CheckCircle,
  Loader2,
  Plus,
} from 'lucide-react'

import resumeService from '../../services/resumeService'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function getErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.file) return Array.isArray(data.file) ? data.file[0] : data.file
  if (data?.title) return Array.isArray(data.title) ? data.title[0] : data.title

  return 'Something went wrong. Please try again.'
}

function formatFileSize(bytes) {
  if (!bytes) return '0 KB'

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDate(date) {
  if (!date) return 'Unknown date'

  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function ResumesPage() {
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [defaultingId, setDefaultingId] = useState(null)

  const [title, setTitle] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [isDefault, setIsDefault] = useState(false)
  const [editingResume, setEditingResume] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fileInputRef = useRef(null)

  useEffect(() => {
    loadResumes()
  }, [])

  const loadResumes = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await resumeService.getResumes()

      setResumes(
        Array.isArray(response)
          ? response
          : response?.results || []
      )
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setSelectedFile(null)
    setIsDefault(false)
    setEditingResume(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      setSelectedFile(null)
      return
    }

    const extension = file.name.split('.').pop().toLowerCase()

    if (!['pdf', 'docx'].includes(extension)) {
      setError('Only PDF and DOCX files are allowed.')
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

    setError('')
    setSuccess('')
    setSelectedFile(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!title.trim()) {
      setError('Please enter a resume title.')
      return
    }

    if (!editingResume && !selectedFile) {
      setError('Please select a resume file.')
      return
    }

    if (selectedFile && selectedFile.size > MAX_FILE_SIZE) {
      setError('File size must not exceed 5 MB.')
      return
    }

    try {
      setSubmitting(true)

      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('is_default', String(isDefault))

      if (selectedFile) {
        formData.append('file', selectedFile)
      }

      if (editingResume) {
        await resumeService.updateResume(editingResume.id, formData)
        setSuccess('Resume updated successfully.')
      } else {
        await resumeService.uploadResume(formData)
        setSuccess('Resume uploaded successfully.')
      }

      resetForm()
      await loadResumes()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (resume) => {
    setEditingResume(resume)
    setTitle(resume.title || '')
    setIsDefault(resume.is_default || false)
    setSelectedFile(null)
    setError('')
    setSuccess('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resume.title}"?`
    )

    if (!confirmed) return

    try {
      setDeletingId(resume.id)
      setError('')
      setSuccess('')

      await resumeService.deleteResume(resume.id)

      if (editingResume?.id === resume.id) {
        resetForm()
      }

      setSuccess('Resume deleted successfully.')
      await loadResumes()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const handleSetDefault = async (resume) => {
    try {
      setDefaultingId(resume.id)
      setError('')
      setSuccess('')

      const formData = new FormData()
      formData.append('title', resume.title)
      formData.append('is_default', 'true')

      await resumeService.updateResume(resume.id, formData)

      setSuccess('Default resume updated successfully.')
      await loadResumes()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDefaultingId(null)
    }
  }

  const handleDownload = async (resume) => {
    try {
      setDownloadingId(resume.id)
      setError('')

      const blob = await resumeService.downloadResume(resume.id)
      const url = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = resume.original_filename || `${resume.title}.${resume.file_type?.toLowerCase() || 'pdf'}`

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

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <FileText size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Resume Management
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Upload and manage the resumes you use when applying for jobs.
              </p>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="text-red-500 hover:text-red-700"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle size={19} className="mt-0.5 shrink-0" />
            <span className="flex-1">{success}</span>
            <button
              type="button"
              onClick={() => setSuccess('')}
              className="text-green-600 hover:text-green-800"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Upload / Edit form */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {editingResume ? 'Update Resume' : 'Upload a Resume'}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {editingResume
                  ? 'Update the title or replace your existing file.'
                  : 'Add a new resume to your profile.'}
              </p>
            </div>

            {editingResume && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="resume-title"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Resume title
              </label>

              <input
                id="resume-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Software Developer Resume"
                maxLength={255}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="resume-file"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Resume file {editingResume ? '(optional)' : ''}
              </label>

              <label
                htmlFor="resume-file"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
              >
                <div className="mb-3 rounded-full bg-blue-100 p-3 text-blue-700">
                  <Upload size={23} />
                </div>

                <span className="text-sm font-medium text-gray-800">
                  {selectedFile
                    ? selectedFile.name
                    : editingResume
                      ? 'Choose a replacement file'
                      : 'Click to select your resume'}
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  PDF or DOCX · Maximum file size: 5 MB
                </span>

                {selectedFile && (
                  <span className="mt-2 text-xs font-medium text-blue-700">
                    {formatFileSize(selectedFile.size)}
                  </span>
                )}
              </label>

              <input
                ref={fileInputRef}
                id="resume-file"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="hidden"
              />

              {editingResume && !selectedFile && (
                <p className="mt-2 text-xs text-gray-500">
                  Leave this empty to keep the current file.
                </p>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(event) => setIsDefault(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />

              <span>
                <span className="block text-sm font-medium text-gray-800">
                  Set as my default resume
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Use this resume as your primary resume when applying for jobs.
                </span>
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  {editingResume ? <RefreshCw size={18} /> : <Plus size={18} />}
                  {editingResume ? 'Update Resume' : 'Upload Resume'}
                </>
              )}
            </button>
          </form>
        </div>

        {/* Resume list */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              My Resumes
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {resumes.length} {resumes.length === 1 ? 'resume' : 'resumes'} uploaded
            </p>
          </div>

          <button
            type="button"
            onClick={loadResumes}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16">
            <Loader2 size={30} className="animate-spin text-blue-600" />
            <p className="mt-3 text-sm text-gray-500">
              Loading your resumes...
            </p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-500">
              <FileText size={30} />
            </div>

            <h3 className="text-lg font-semibold text-gray-900">
              No resumes uploaded yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Upload your first resume to keep it ready for your job applications.
            </p>

            <button
              type="button"
              onClick={() => document.getElementById('resume-title')?.focus()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Upload Your First Resume
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-700">
                      <File size={26} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words font-semibold text-gray-900">
                          {resume.title}
                        </h3>

                        {resume.is_default && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                            <Star size={12} />
                            Default
                          </span>
                        )}
                      </div>

                      <p className="mt-2 break-all text-xs text-gray-500">
                        {resume.original_filename}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                        <span className="rounded-md bg-gray-100 px-2 py-1 font-medium text-gray-600">
                          {resume.file_type}
                        </span>

                        <span>{formatFileSize(resume.file_size)}</span>

                        <span>
                          Uploaded {formatDate(resume.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {resume.file_url && (
                      <a
                        href={resume.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <Eye size={16} />
                        View
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDownload(resume)}
                      disabled={downloadingId === resume.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      {downloadingId === resume.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Download size={16} />
                      )}
                      Download
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(resume)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                    >
                      <RefreshCw size={16} />
                      Edit
                    </button>

                    {!resume.is_default && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(resume)}
                        disabled={defaultingId === resume.id}
                        title="Set as default"
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        {defaultingId === resume.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <StarOff size={16} />
                        )}
                        Default
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(resume)}
                      disabled={deletingId === resume.id}
                      title="Delete resume"
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === resume.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Information */}
        <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-blue-700" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900">
                Resume upload guidelines
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-blue-800">
                You can upload PDF or DOCX files up to 5 MB. You can store multiple
                resumes, but only one can be your default resume at a time.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default ResumesPage