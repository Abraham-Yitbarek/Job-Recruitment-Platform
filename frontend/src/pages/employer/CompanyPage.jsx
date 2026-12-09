
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  Upload,
  Save,
  ShieldCheck,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react'
import companyService from '../../services/companyService'

const emptyCompany = {
  name: '',
  email: '',
  phone: '',
  website: '',
  industry: '',
  company_size: '',
  country: 'Ethiopia',
  region: '',
  city: '',
  address: '',
  description: '',
}

const companySizes = [
  { value: '1-10', label: '1–10 employees' },
  { value: '11-50', label: '11–50 employees' },
  { value: '51-200', label: '51–200 employees' },
  { value: '201-500', label: '201–500 employees' },
  { value: '501-1000', label: '501–1,000 employees' },
  { value: '1000+', label: '1,000+ employees' },
]

const documentTypes = [
  { value: 'BUSINESS_LICENSE', label: 'Business License' },
  { value: 'TAX_CERTIFICATE', label: 'Tax Certificate' },
  { value: 'REGISTRATION_CERTIFICATE', label: 'Registration Certificate' },
  { value: 'OTHER', label: 'Other' },
]

const verificationLabels = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  SUSPENDED: 'Suspended',
}

const verificationStyles = {
  PENDING: 'bg-amber-100 text-amber-800',
  UNDER_REVIEW: 'bg-blue-100 text-blue-800',
  VERIFIED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  SUSPENDED: 'bg-slate-200 text-slate-700',
}

const documentStatusStyles = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
}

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

      return values.map(item => {
        if (typeof item === 'string') {
          return `${field}: ${item}`
        }

        return `${field}: ${JSON.stringify(item)}`
      })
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

function getMediaUrl(path) {
  if (!path) return ''

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  const apiBase =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

  const serverBase = apiBase.replace(/\/api\/?$/, '')

  return `${serverBase}${path.startsWith('/') ? path : `/${path}`}`
}

function formatFileSize(bytes) {
  if (!bytes) return ''

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function CompanyPage() {
  const logoInputRef = useRef(null)
  const documentInputRef = useRef(null)

  const [company, setCompany] = useState(emptyCompany)
  const [companyId, setCompanyId] = useState(null)
  const [documents, setDocuments] = useState([])

  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')
  const [documentFile, setDocumentFile] = useState(null)
  const [documentType, setDocumentType] = useState('BUSINESS_LICENSE')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingDocument, setUploadingDocument] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadCompany()
  }, [])

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview('')
      return
    }

    const previewUrl = URL.createObjectURL(logoFile)
    setLogoPreview(previewUrl)

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [logoFile])

  const loadCompany = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await companyService.getCompanies()
      const companies = getList(response)

      if (companies.length > 0) {
        const currentCompany = companies[0]

        setCompanyId(currentCompany.id)
        setCompany({
          ...emptyCompany,
          ...currentCompany,
        })

        await loadDocuments(currentCompany.id)
      } else {
        setCompany(emptyCompany)
        setCompanyId(null)
        setDocuments([])
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  const loadDocuments = async id => {
    try {
      const response = await companyService.getDocuments(id)
      setDocuments(getList(response))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  const handleChange = event => {
    const { name, value } = event.target

    setCompany(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleLogoChange = event => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png']

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a PNG or JPG image.')
      event.target.value = ''
      return
    }

    setLogoFile(file)
    setError('')
    setSuccess('')
  }

  const handleSave = async event => {
    event.preventDefault()

    if (!company.name.trim()) {
      setError('Company name is required.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = {
        ...company,
        name: company.name.trim(),
        slug: createSlug(company.name),
      }

      let savedCompany

      if (companyId) {
        savedCompany = await companyService.updateCompany(
          companyId,
          payload
        )
      } else {
        savedCompany = await companyService.createCompany(payload)
        setCompanyId(savedCompany.id)
      }

      setCompany(previous => ({
        ...previous,
        ...savedCompany,
      }))

      if (logoFile && savedCompany.id) {
        const formData = new FormData()
        formData.append('logo', logoFile)

        const updatedCompany = await companyService.updateCompany(
          savedCompany.id,
          formData
        )

        setCompany(previous => ({
          ...previous,
          ...updatedCompany,
        }))

        setLogoFile(null)

        if (logoInputRef.current) {
          logoInputRef.current.value = ''
        }
      }

      setSuccess('Company profile saved successfully.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const handleDocumentUpload = async event => {
    event.preventDefault()

    if (!companyId) {
      setError('Please save your company profile before uploading documents.')
      return
    }

    if (!documentFile) {
      setError('Please select a document to upload.')
      return
    }

    setUploadingDocument(true)
    setError('')
    setSuccess('')

    try {
      const formData = new FormData()
      formData.append('document_type', documentType)
      formData.append('file', documentFile)

      await companyService.uploadDocument(companyId, formData)

      setDocumentFile(null)

      if (documentInputRef.current) {
        documentInputRef.current.value = ''
      }

      await loadDocuments(companyId)

      setSuccess('Verification document uploaded successfully.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setUploadingDocument(false)
    }
  }

  const handleDocumentChange = event => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedExtensions = /\.(pdf|jpg|jpeg|png)$/i

    if (!allowedExtensions.test(file.name)) {
      setError('Only PDF, JPG, JPEG, and PNG documents are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('The document cannot exceed 10 MB.')
      event.target.value = ''
      return
    }

    setDocumentFile(file)
    setError('')
    setSuccess('')
  }

  const verificationStatus = company.verification_status || 'PENDING'

  const companyLogo = logoPreview || getMediaUrl(company.logo)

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
        <div className="mb-8">
          <Link
            to="/employer/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-slate-900">
            Company Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your company information and verification details.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <div className="mb-8 flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <ShieldCheck size={23} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-semibold text-slate-900">
                Company verification
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  verificationStyles[verificationStatus] ||
                  verificationStyles.PENDING
                }`}
              >
                {verificationLabels[verificationStatus] || verificationStatus}
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {verificationStatus === 'VERIFIED'
                ? 'Your company has been verified.'
                : verificationStatus === 'REJECTED'
                  ? 'Your company verification was rejected. Review the document feedback and contact the administration team.'
                  : verificationStatus === 'SUSPENDED'
                    ? 'Your company verification is currently suspended.'
                    : verificationStatus === 'UNDER_REVIEW'
                      ? 'Your company documents are being reviewed by the administration team.'
                      : 'Complete your company profile and upload the required documents. The administration team will review your submission.'}
            </p>

            {company.verified_at && (
              <p className="mt-2 text-xs text-slate-500">
                Verified on:{' '}
                {new Date(company.verified_at).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Company Logo
            </h2>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-slate-400">
                {companyLogo ? (
                  <img
                    src={companyLogo}
                    alt="Company logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 size={42} />
                )}
              </div>

              <div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                  onChange={handleLogoChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Upload size={17} />
                  Choose Logo
                </button>

                <p className="mt-2 text-xs text-slate-400">
                  PNG or JPG image.
                </p>

                {logoFile && (
                  <p className="mt-1 text-xs font-medium text-blue-700">
                    {logoFile.name} — save the profile to upload.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Building2 size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Basic Information
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Name
                </label>

                <input
                  name="name"
                  value={company.name}
                  onChange={handleChange}
                  placeholder="Enter your company name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Industry
                </label>

                <input
                  name="industry"
                  value={company.industry}
                  onChange={handleChange}
                  placeholder="e.g. Technology"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Size
                </label>

                <select
                  name="company_size"
                  value={company.company_size}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select company size</option>
                  {companySizes.map(size => (
                    <option key={size.value} value={size.value}>
                      {size.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Email
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    name="email"
                    type="email"
                    value={company.email}
                    onChange={handleChange}
                    placeholder="contact@company.com"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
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
                    value={company.phone}
                    onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Website
                </label>

                <div className="relative">
                  <Globe
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    name="website"
                    type="url"
                    value={company.website}
                    onChange={handleChange}
                    placeholder="https://www.company.com"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Description
                </label>

                <textarea
                  name="description"
                  value={company.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell job seekers about your company, mission, services, and work culture..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-2.5 text-green-700">
                <MapPin size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Company Location
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Country
                </label>

                <input
                  name="country"
                  value={company.country}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Region / State
                </label>

                <input
                  name="region"
                  value={company.region}
                  onChange={handleChange}
                  placeholder="Enter region"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City
                </label>

                <input
                  name="city"
                  value={company.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Street Address
                </label>

                <input
                  name="address"
                  value={company.address}
                  onChange={handleChange}
                  placeholder="Enter street address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-2.5 text-purple-700">
              <FileText size={21} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              Verification Documents
            </h2>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Upload your official company registration, business license,
            or tax certificate. Accepted formats: PDF, JPG, and PNG.
            Maximum file size: 10 MB.
          </p>

          <form onSubmit={handleDocumentUpload} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Document Type
              </label>

              <select
                value={documentType}
                onChange={event => setDocumentType(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {documentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <input
              ref={documentInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleDocumentChange}
              className="block w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
            />

            {documentFile && (
              <p className="text-xs text-slate-500">
                Selected: {documentFile.name} ({formatFileSize(documentFile.size)})
              </p>
            )}

            <button
              type="submit"
              disabled={!companyId || !documentFile || uploadingDocument}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingDocument ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Upload size={17} />
              )}
              {uploadingDocument ? 'Uploading...' : 'Upload Document'}
            </button>
          </form>

          <div className="mt-7 border-t border-slate-100 pt-5">
            <h3 className="mb-4 text-sm font-bold text-slate-800">
              Uploaded Documents
            </h3>

            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">
                No verification documents uploaded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {documents.map(document => {
                  const documentUrl = getMediaUrl(document.file)

                  return (
                    <div
                      key={document.id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-lg bg-slate-100 p-2.5 text-slate-600">
                          <FileText size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {document.original_filename}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {documentTypes.find(
                              type => type.value === document.document_type
                            )?.label || document.document_type}

                            {document.file_size
                              ? ` · ${formatFileSize(document.file_size)}`
                              : ''}
                          </p>

                          {document.rejection_reason && (
                            <p className="mt-1 text-xs text-red-600">
                              Reason: {document.rejection_reason}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                            documentStatusStyles[document.status] ||
                            'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {document.status}
                        </span>

                        {documentUrl && (
                          <a
                            href={documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            View
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default CompanyPage