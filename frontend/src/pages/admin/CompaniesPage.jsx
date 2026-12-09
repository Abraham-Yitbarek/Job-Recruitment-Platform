
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Building2,
  Search,
  RefreshCw,
  Eye,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  AlertCircle,
  X,
  ExternalLink,
  History,
  MapPin,
  Globe,
  Mail,
  Phone,
  Loader2,
  Ban,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import companyService from '../../services/companyService'

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700',
  UNDER_REVIEW: 'bg-blue-50 text-blue-700',
  VERIFIED: 'bg-green-50 text-green-700',
  REJECTED: 'bg-red-50 text-red-700',
  SUSPENDED: 'bg-slate-100 text-slate-700',
  APPROVED: 'bg-green-50 text-green-700',
}

const DOCUMENT_TYPES = {
  BUSINESS_LICENSE: 'Business License',
  TAX_CERTIFICATE: 'Tax Certificate',
  REGISTRATION_CERTIFICATE: 'Registration Certificate',
  OTHER: 'Other Document',
}

function getMediaUrl(url) {
  if (!url) return ''

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
  const serverBase = apiBase.replace(/\/api\/?$/, '')

  return `${serverBase}${url.startsWith('/') ? '' : '/'}${url}`
}

function formatDate(value) {
  if (!value) return 'Not available'

  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatFileSize(bytes) {
  if (!bytes) return 'Unknown size'

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail

  if (data && typeof data === 'object') {
    const firstValue = Object.values(data)[0]

    if (Array.isArray(firstValue)) return firstValue[0]
    if (typeof firstValue === 'string') return firstValue
  }

  return fallback
}

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-600'

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {(status || 'UNKNOWN').replaceAll('_', ' ')}
    </span>
  )
}

function CompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [actionLoading, setActionLoading] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [verificationNotes, setVerificationNotes] = useState('')
  const [documentToReject, setDocumentToReject] = useState(null)
  const [verificationAction, setVerificationAction] = useState('')

  // Stable function: changing or closing the modal will not trigger another fetch.
  const loadCompanies = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await companyService.getAdminCompanies()

      const results = Array.isArray(response)
        ? response
        : response?.results || []

      setCompanies(results)

      // Update an open company without reopening a closed modal.
      setSelectedCompany((current) => {
        if (!current) return null

        const updated = results.find(
          (company) => company.id === current.id,
        )

        return updated || current
      })
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Unable to load registered companies.',
        ),
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadCompanies()
  }, [loadCompanies])

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const searchValue = search.toLowerCase()

      const matchesSearch = [
        company.name,
        company.industry,
        company.country,
        company.region,
        company.city,
        company.email,
      ].some((value) => value?.toLowerCase().includes(searchValue))

      const matchesStatus =
        statusFilter === 'ALL' ||
        company.verification_status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [companies, search, statusFilter])

  const statistics = useMemo(() => ({
    total: companies.length,
    pending: companies.filter(
      (company) => company.verification_status === 'PENDING',
    ).length,
    underReview: companies.filter(
      (company) => company.verification_status === 'UNDER_REVIEW',
    ).length,
    verified: companies.filter(
      (company) => company.verification_status === 'VERIFIED',
    ).length,
    rejected: companies.filter(
      (company) => company.verification_status === 'REJECTED',
    ).length,
  }), [companies])

  const openCompany = async (company) => {
    setSelectedCompany(company)
    setHistory([])
    setError('')
    setSuccess('')
    setVerificationNotes('')
    setVerificationAction('')
    setDocumentToReject(null)
    setRejectionReason('')

    try {
      const result = await companyService.getCompanyVerificationHistory(
        company.id,
      )

      setHistory(
        Array.isArray(result) ? result : result?.results || [],
      )
    } catch {
      setHistory([])
    }
  }

  const handleDocumentReview = async (documentId, status, reason = '') => {
    setActionLoading(documentId)
    setError('')
    setSuccess('')

    try {
      await companyService.reviewCompanyDocument(documentId, {
        status,
        rejection_reason: reason,
      })

      setSuccess(
        status === 'APPROVED'
          ? 'Document approved successfully.'
          : 'Document rejected successfully.',
      )

      setDocumentToReject(null)
      setRejectionReason('')

      await loadCompanies(true)
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, 'Unable to review this document.'),
      )
    } finally {
      setActionLoading('')
    }
  }

  const handleVerification = async (newStatus) => {
    if (
      ['REJECTED', 'SUSPENDED'].includes(newStatus) &&
      !verificationNotes.trim()
    ) {
      setError('Please provide a reason for this decision.')
      return
    }

    setActionLoading('verification')
    setError('')
    setSuccess('')

    try {
      await companyService.updateCompanyVerification(
        selectedCompany.id,
        {
          status: newStatus,
          notes: verificationNotes,
        },
      )

      setSuccess(`Company status updated to ${newStatus.replaceAll('_', ' ')}.`)
      setVerificationNotes('')
      setVerificationAction('')

      await loadCompanies(true)

      const updated = await companyService.getAdminCompanies()
      const results = Array.isArray(updated)
        ? updated
        : updated?.results || []

      const company = results.find(
        (item) => item.id === selectedCompany.id,
      )

      if (company) {
        setSelectedCompany((current) => {
          if (!current || current.id !== company.id) return current
          return company
        })

        const historyResponse =
          await companyService.getCompanyVerificationHistory(company.id)

        setHistory(
          Array.isArray(historyResponse)
            ? historyResponse
            : historyResponse?.results || [],
        )
      }
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Unable to update company verification.',
        ),
      )
    } finally {
      setActionLoading('')
    }
  }

  const closeModal = () => {
    setSelectedCompany(null)
    setHistory([])
    setError('')
    setSuccess('')
    setVerificationNotes('')
    setVerificationAction('')
    setDocumentToReject(null)
    setRejectionReason('')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              <ShieldCheck size={17} />
              Platform Administration
            </div>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Company Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review company registrations and manage verification decisions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadCompanies(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Total Companies', value: statistics.total, icon: Building2, color: 'bg-blue-50 text-blue-700' },
            { label: 'Pending', value: statistics.pending, icon: Clock, color: 'bg-amber-50 text-amber-700' },
            { label: 'Under Review', value: statistics.underReview, icon: Eye, color: 'bg-indigo-50 text-indigo-700' },
            { label: 'Verified', value: statistics.verified, icon: CheckCircle2, color: 'bg-green-50 text-green-700' },
            { label: 'Rejected', value: statistics.rejected, icon: XCircle, color: 'bg-red-50 text-red-700' },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon size={20} />
                </div>

                <p className="mt-4 text-sm text-slate-500">{item.label}</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  {item.value}
                </h2>
              </div>
            )
          })}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-4 top-3.5 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search company, industry, location or email..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="ALL">All statuses</option>
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="VERIFIED">Verified</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Loader2 size={30} className="animate-spin text-blue-600" />
              <p className="mt-3 text-sm">Loading companies...</p>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="py-20 text-center">
              <Building2 size={38} className="mx-auto text-slate-300" />
              <h3 className="mt-4 font-semibold text-slate-800">
                No companies found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredCompanies.map((company) => (
                <div
                  key={company.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    {company.logo ? (
                      <img
                        src={getMediaUrl(company.logo)}
                        alt={`${company.name} logo`}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                        <Building2 size={22} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">
                        {company.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {company.industry || 'Industry not specified'}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {[company.city, company.country].filter(Boolean).join(', ') || 'Location not specified'}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Registered {formatDate(company.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={company.verification_status} />

                    <button
                      type="button"
                      onClick={() => openCompany(company)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                    >
                      <Eye size={16} />
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
            Showing {filteredCompanies.length} of {companies.length} companies
          </div>
        </section>
      </div>

      {selectedCompany && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:p-8">
          <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
              <div className="flex min-w-0 items-center gap-4">
                {selectedCompany.logo ? (
                  <img
                    src={getMediaUrl(selectedCompany.logo)}
                    alt=""
                    className="h-14 w-14 rounded-xl border border-slate-100 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                    <Building2 size={24} />
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedCompany.name}
                  </h2>

                  <div className="mt-2">
                    <StatusBadge status={selectedCompany.verification_status} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close company review"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-8 overflow-y-auto p-6">
              <section>
                <h3 className="mb-4 font-bold text-slate-900">
                  Company Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { label: 'Industry', value: selectedCompany.industry },
                    { label: 'Company Size', value: selectedCompany.company_size },
                    { label: 'Email', value: selectedCompany.email, icon: Mail },
                    { label: 'Phone', value: selectedCompany.phone, icon: Phone },
                    { label: 'Website', value: selectedCompany.website, icon: Globe },
                    {
                      label: 'Location',
                      value: [
                        selectedCompany.address,
                        selectedCompany.city,
                        selectedCompany.region,
                        selectedCompany.country,
                      ].filter(Boolean).join(', '),
                      icon: MapPin,
                    },
                  ].map((item) => {
                    const Icon = item.icon

                    return (
                      <div key={item.label} className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-400">{item.label}</p>
                        <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
                          {Icon && <Icon size={15} className="shrink-0 text-slate-400" />}
                          {item.label === 'Website' && item.value ? (
                            <a
                              href={item.value}
                              target="_blank"
                              rel="noreferrer"
                              className="truncate text-blue-700 hover:underline"
                            >
                              {item.value}
                            </a>
                          ) : (
                            <span>{item.value || 'Not provided'}</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {selectedCompany.description && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-400">Description</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {selectedCompany.description}
                    </p>
                  </div>
                )}
              </section>

              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">
                    Verification Documents
                  </h3>

                  <span className="text-xs text-slate-400">
                    {selectedCompany.documents?.length || 0} documents
                  </span>
                </div>

                {!selectedCompany.documents?.length ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                    <FileText size={30} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm text-slate-500">
                      No verification documents uploaded.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedCompany.documents.map((document) => (
                      <div
                        key={document.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                              <FileText size={20} />
                            </div>

                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-semibold text-slate-800">
                                {DOCUMENT_TYPES[document.document_type] || document.document_type}
                              </h4>

                              <p className="mt-1 truncate text-xs text-slate-500">
                                {document.original_filename || 'Uploaded document'}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {formatFileSize(document.file_size)} · {formatDate(document.created_at)}
                              </p>

                              {document.rejection_reason && (
                                <p className="mt-2 text-xs text-red-600">
                                  Reason: {document.rejection_reason}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={document.status} />

                            {document.file && (
                              <a
                                href={getMediaUrl(document.file)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                              >
                                <ExternalLink size={14} />
                                Open
                              </a>
                            )}
                          </div>
                        </div>

                        {document.status === 'PENDING' && (
                          <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                            <button
                              type="button"
                              disabled={actionLoading === document.id}
                              onClick={() => handleDocumentReview(document.id, 'APPROVED')}
                              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                            >
                              {actionLoading === document.id ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() => setDocumentToReject(document)}
                              className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <h3 className="mb-4 font-bold text-slate-900">
                  Verification Decision
                </h3>

                <div className="rounded-xl border border-slate-200 p-4">
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Notes or decision reason
                  </label>

                  <textarea
                    value={verificationNotes}
                    onChange={(event) => setVerificationNotes(event.target.value)}
                    rows={3}
                    placeholder="Add notes for this verification decision..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                  />

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={actionLoading === 'verification'}
                      onClick={() => handleVerification('UNDER_REVIEW')}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                      Mark Under Review
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading === 'verification'}
                      onClick={() => handleVerification('VERIFIED')}
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <ShieldCheck size={14} />
                      Verify Company
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading === 'verification'}
                      onClick={() => handleVerification('REJECTED')}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle size={14} />
                      Reject Company
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading === 'verification'}
                      onClick={() => handleVerification('SUSPENDED')}
                      className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                    >
                      <Ban size={14} />
                      Suspend Company
                    </button>
                  </div>

                  {actionLoading === 'verification' && (
                    <p className="mt-3 flex items-center gap-2 text-xs text-blue-700">
                      <Loader2 size={14} className="animate-spin" />
                      Updating verification status...
                    </p>
                  )}
                </div>
              </section>

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <History size={18} className="text-slate-500" />
                  <h3 className="font-bold text-slate-900">
                    Verification History
                  </h3>
                </div>

                {history.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                    No verification history available.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {history.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl bg-slate-50 p-4"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={entry.previous_status || 'PENDING'} />
                          <span className="text-xs text-slate-400">to</span>
                          <StatusBadge status={entry.new_status} />
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          {entry.changed_by_email || 'Administrator'} · {formatDate(entry.created_at)}
                        </p>

                        {entry.notes && (
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                            {entry.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {documentToReject && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Reject Document
              </h3>

              <button
                type="button"
                onClick={() => {
                  setDocumentToReject(null)
                  setRejectionReason('')
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Provide a reason so the company knows what needs to be corrected.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              rows={4}
              placeholder="Explain why this document is being rejected..."
              className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-red-400"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDocumentToReject(null)
                  setRejectionReason('')
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!rejectionReason.trim() || actionLoading === documentToReject.id}
                onClick={() => handleDocumentReview(
                  documentToReject.id,
                  'REJECTED',
                  rejectionReason,
                )}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reject Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CompaniesPage