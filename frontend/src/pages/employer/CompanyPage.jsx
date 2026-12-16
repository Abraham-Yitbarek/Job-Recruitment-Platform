
import { useEffect, useRef, useState } from 'react'
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Upload,
  Save,
  ShieldCheck,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  BriefcaseBusiness,
  Sparkles,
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
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  UNDER_REVIEW: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  VERIFIED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/20',
  SUSPENDED: 'bg-slate-100 text-slate-700 ring-slate-500/20',
}

const documentStatusStyles = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/20',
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

function SectionHeading({ icon: Icon, title, description, iconClass = 'bg-blue-50 text-blue-700' }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
    </div>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'

const iconInputClass =
  'w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'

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

    return () => URL.revokeObjectURL(previewUrl)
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
        savedCompany = await companyService.updateCompany(companyId, payload)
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
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fc]">
        <div className="text-center">
          <Loader2 size={34} className="mx-auto animate-spin text-blue-700" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading company profile...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">

        {/* Page Header */}
        <header className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1">
            <Sparkles size={13} className="text-blue-700" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Company Workspace
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
            Company Profile
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Manage your company information, build credibility with candidates,
            and complete your company verification.
          </p>
        </header>

        {/* Feedback Messages */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Verification Status */}
        <section className="relative mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="absolute inset-y-0 left-0 w-1 bg-blue-600" />

          <div className="flex items-start gap-4 p-5 pl-6 sm:p-7 sm:pl-8">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
              <ShieldCheck size={28} strokeWidth={1.8} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Company Verification
                </h2>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${verificationStyles[verificationStatus] || verificationStyles.PENDING}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {verificationLabels[verificationStatus] || verificationStatus}
                </span>
              </div>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                {verificationStatus === 'VERIFIED'
                  ? 'Your company has been verified. You can now build trust with candidates and use the employer recruitment features.'
                  : verificationStatus === 'REJECTED'
                    ? 'Your company verification was rejected. Review the document feedback and contact the administration team.'
                    : verificationStatus === 'SUSPENDED'
                      ? 'Your company verification is currently suspended.'
                      : verificationStatus === 'UNDER_REVIEW'
                        ? 'Your company documents are being reviewed by the administration team.'
                        : 'Complete your company profile and upload the required documents. The administration team will review your submission.'}
              </p>

              {company.verified_at && (
                <p className="mt-3 text-xs font-medium text-slate-500">
                  Verified on: {new Date(company.verified_at).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </section>

        <form onSubmit={handleSave} className="space-y-7">

          {/* Company Logo */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading
              icon={Building2}
              title="Company Logo"
              description="Upload your company's brand image."
            />

            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-slate-300">
                {companyLogo ? (
                  <img
                    src={companyLogo}
                    alt="Company logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 size={42} strokeWidth={1.5} />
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
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Upload size={16} />
                  Choose Logo
                </button>

                <p className="mt-2 text-xs text-slate-400">
                  PNG or JPG image.
                </p>

                {logoFile && (
                  <p className="mt-2 text-xs font-medium text-blue-700">
                    {logoFile.name} — save the profile to upload.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Basic Information */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading
              icon={Building2}
              title="Basic Information"
              description="Tell candidates about your company."
            />

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <Field label="Company Name" className="sm:col-span-2">
                <input
                  name="name"
                  value={company.name}
                  onChange={handleChange}
                  placeholder="Enter your company name"
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Industry">
                <input
                  name="industry"
                  value={company.industry}
                  onChange={handleChange}
                  placeholder="e.g. Technology"
                  className={inputClass}
                />
              </Field>

              <Field label="Company Size">
                <select
                  name="company_size"
                  value={company.company_size}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select company size</option>
                  {companySizes.map(size => (
                    <option key={size.value} value={size.value}>
                      {size.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Company Email">
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    value={company.email}
                    onChange={handleChange}
                    placeholder="contact@company.com"
                    className={iconInputClass}
                  />
                </div>
              </Field>

              <Field label="Phone Number">
                <div className="relative">
                  <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    name="phone"
                    value={company.phone}
                    onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    className={iconInputClass}
                  />
                </div>
              </Field>

              <Field label="Company Website" className="sm:col-span-2">
                <div className="relative">
                  <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    name="website"
                    type="url"
                    value={company.website}
                    onChange={handleChange}
                    placeholder="https://www.company.com"
                    className={iconInputClass}
                  />
                </div>
              </Field>

              <Field label="Company Description" className="sm:col-span-2">
                <textarea
                  name="description"
                  value={company.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell job seekers about your company, mission, services, and work culture..."
                  className={`${inputClass} resize-y`}
                />
              </Field>
            </div>
          </section>

          {/* Company Location */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading
              icon={MapPin}
              title="Company Location"
              description="Where candidates can find your company."
              iconClass="bg-emerald-50 text-emerald-700"
            />

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <Field label="Country">
                <input
                  name="country"
                  value={company.country}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Region / State">
                <input
                  name="region"
                  value={company.region}
                  onChange={handleChange}
                  placeholder="Enter region"
                  className={inputClass}
                />
              </Field>

              <Field label="City">
                <input
                  name="city"
                  value={company.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className={inputClass}
                />
              </Field>

              <Field label="Street Address">
                <input
                  name="address"
                  value={company.address}
                  onChange={handleChange}
                  placeholder="Enter street address"
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          {/* Save Company */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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

        {/* Verification Documents */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-7">
            <SectionHeading
              icon={FileText}
              title="Verification Documents"
              description="Upload official documents to verify your company."
              iconClass="bg-violet-50 text-violet-700"
            />

            <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-500">
              Upload your official company registration, business license,
              or tax certificate. Accepted formats: PDF, JPG, and PNG.
              Maximum file size: 10 MB.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            <form onSubmit={handleDocumentUpload} className="space-y-5">
              <div className="grid gap-5 lg:grid-cols-[0.7fr_1fr_auto] lg:items-end">
                <Field label="Document Type">
                  <select
                    value={documentType}
                    onChange={event => setDocumentType(event.target.value)}
                    className={inputClass}
                  >
                    {documentTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Choose Document">
                  <input
                    ref={documentInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    onChange={handleDocumentChange}
                    className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                  />
                </Field>

                <button
                  type="submit"
                  disabled={!companyId || !documentFile || uploadingDocument}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploadingDocument ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Upload size={17} />
                  )}
                  {uploadingDocument ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>

              {documentFile && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-xs text-blue-700">
                  <FileText size={15} />
                  <span className="font-semibold">{documentFile.name}</span>
                  <span className="text-blue-500">
                    ({formatFileSize(documentFile.size)})
                  </span>
                </div>
              )}
            </form>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Uploaded Documents
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Track the review status of your submitted documents.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  <FileText size={13} />
                  {documents.length} document{documents.length !== 1 ? 's' : ''}
                </span>
              </div>

              {documents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-300 shadow-sm">
                    <FileText size={26} />
                  </div>

                  <h4 className="mt-4 font-semibold text-slate-800">
                    No verification documents yet
                  </h4>

                  <p className="mt-2 text-sm text-slate-500">
                    Upload your company documents to begin the verification process.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map(document => {
                    const documentUrl = getMediaUrl(document.file)

                    return (
                      <div
                        key={document.id}
                        className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                            <FileText size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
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
                              <p className="mt-2 text-xs leading-5 text-red-600">
                                Reason: {document.rejection_reason}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${documentStatusStyles[document.status] || 'bg-slate-100 text-slate-700 ring-slate-500/20'}`}
                          >
                            {document.status}
                          </span>

                          {documentUrl && (
                            <a
                              href={documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                            >
                              View Document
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
          </div>
        </section>

        {/* Footer Note */}
        <div className="mt-9 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-5 text-xs text-slate-400 sm:flex-row">
          <p>HireHub Employer Workspace</p>
          <p>Manage your company information and verification in one place.</p>
        </div>
      </div>
    </div>
  )
}

export default CompanyPage