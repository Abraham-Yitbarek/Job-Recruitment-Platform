
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  UserPlus,
  Mail,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserMinus,
  UserCog,
  Ban,
  RefreshCw,
} from 'lucide-react'
import companyService from '../../services/companyService'
import useAuthStore from '../../store/authStore'

function getList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

function getErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data?.detail === 'string') return data.detail

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, value]) => {
        return `${field}: ${Array.isArray(value) ? value.join(' ') : value}`
      })
      .join(' ')
  }

  return error?.message || 'Something went wrong.'
}

function TeamPage() {
  const user = useAuthStore(state => state.user)

  const [companyId, setCompanyId] = useState(null)
  const [members, setMembers] = useState([])
  const [invitations, setInvitations] = useState([])
  const [myRole, setMyRole] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('RECRUITER')
  const [loading, setLoading] = useState(true)
  const [inviting, setInviting] = useState(false)
  const [respondingId, setRespondingId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [removingId, setRemovingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadTeam()
  }, [])

  const loadTeam = async () => {
    setLoading(true)
    setError('')

    try {
      const [companiesResponse, invitationsResponse] = await Promise.all([
        companyService.getCompanies(),
        companyService.getMyInvitations(),
      ])

      const companies = getList(companiesResponse)
      const pendingInvitations = getList(invitationsResponse)

      setInvitations(pendingInvitations)

      if (!companies.length) {
        setCompanyId(null)
        setMembers([])
        setMyRole('')
        return
      }

      const company = companies[0]
      setCompanyId(company.id)

      try {
        const membersResponse = await companyService.getMembers(company.id)
        const companyMembers = getList(membersResponse)

        setMembers(companyMembers)

        const currentMembership = companyMembers.find(
          member =>
            member.user_email?.toLowerCase() === user?.email?.toLowerCase()
        )

        setMyRole(currentMembership?.role || '')
      } catch (memberError) {
        setMembers([])
        setMyRole('RECRUITER')

        if (memberError?.response?.status !== 403) {
          setError(getErrorMessage(memberError))
        }
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  const handleInvite = async event => {
    event.preventDefault()

    if (!companyId || !email.trim()) return

    setInviting(true)
    setError('')
    setSuccess('')

    try {
      await companyService.inviteMember(companyId, {
        email: email.trim().toLowerCase(),
        role,
      })

      setEmail('')
      setSuccess('Invitation created successfully.')
      await loadTeam()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setInviting(false)
    }
  }

  const handleInvitationResponse = async (invitationId, action) => {
    setRespondingId(invitationId)
    setError('')
    setSuccess('')

    try {
      await companyService.respondToInvitation(invitationId, action)

      setSuccess(
        action === 'accept'
          ? 'Invitation accepted. You are now a member of the company.'
          : 'Invitation declined.'
      )

      await loadTeam()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setRespondingId(null)
    }
  }

  const handleRoleChange = async (member, newRole) => {
    if (!companyId || !newRole || newRole === member.role) return

    setUpdatingId(member.id)
    setError('')
    setSuccess('')

    try {
      await companyService.updateMember(companyId, member.id, {
        role: newRole,
      })

      setSuccess(`Role updated for ${member.user_email}.`)
      await loadTeam()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setUpdatingId(null)
    }
  }

  const handleStatusChange = async member => {
    const newStatus =
      member.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'

    const action =
      newStatus === 'SUSPENDED' ? 'suspend' : 'reactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${member.user_email}?`
    )

    if (!confirmed) return

    setUpdatingId(member.id)
    setError('')
    setSuccess('')

    try {
      await companyService.updateMember(companyId, member.id, {
        status: newStatus,
      })

      setSuccess(`${member.user_email} has been ${action}d.`)
      await loadTeam()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemoveMember = async member => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.user_email} from this company? This action cannot be undone.`
    )

    if (!confirmed) return

    setRemovingId(member.id)
    setError('')
    setSuccess('')

    try {
      await companyService.removeMember(companyId, member.id)

      setSuccess(`${member.user_email} was removed from the company.`)
      await loadTeam()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setRemovingId(null)
    }
  }

  const activeMembers = members.filter(
    member => member.status === 'ACTIVE'
  )

  const pendingMembers = members.filter(
    member => member.status === 'PENDING'
  )

  const canManageTeam = ['OWNER', 'HR_MANAGER'].includes(myRole)

  const canManageMember = member => {
    if (member.role === 'OWNER') return false

    if (myRole === 'OWNER') {
      return true
    }

    return (
      myRole === 'HR_MANAGER' &&
      member.role === 'RECRUITER'
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 size={32} className="animate-spin text-blue-700" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <Link
            to="/employer/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-slate-900">
            Team Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage company invitations, roles and team membership.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Invitations received by the current user */}
        {invitations.length > 0 && (
          <section className="mb-7 rounded-2xl border border-blue-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Mail size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Your Company Invitations
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review invitations sent to your account.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {invitations.map(invitation => (
                <div
                  key={invitation.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {invitation.company_name || 'Company invitation'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Invited as {invitation.role?.replace('_', ' ')}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={respondingId === invitation.id}
                      onClick={() =>
                        handleInvitationResponse(invitation.id, 'accept')
                      }
                      className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                    >
                      {respondingId === invitation.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        'Accept'
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={respondingId === invitation.id}
                      onClick={() =>
                        handleInvitationResponse(invitation.id, 'decline')
                      }
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!companyId ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <Users size={38} className="mx-auto text-slate-400" />

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {invitations.length
                ? 'You have no active company membership yet'
                : 'No company found'}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {invitations.length
                ? 'Accept an invitation above to join a company.'
                : 'Create your company profile before managing team members.'}
            </p>

            {!invitations.length && (
              <Link
                to="/employer/company"
                className="mt-5 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Create Company Profile
              </Link>
            )}
          </div>
        ) : (
          <>
            {canManageTeam && (
              <>
                <div className="mb-7 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <Users className="text-blue-700" size={23} />
                    <p className="mt-4 text-2xl font-bold text-slate-900">
                      {members.length}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Total members
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <CheckCircle2 className="text-green-600" size={23} />
                    <p className="mt-4 text-2xl font-bold text-slate-900">
                      {activeMembers.length}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Active members
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <Clock className="text-amber-600" size={23} />
                    <p className="mt-4 text-2xl font-bold text-slate-900">
                      {pendingMembers.length}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Pending invitations
                    </p>
                  </div>
                </div>

                <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                      <UserPlus size={21} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Invite a Team Member
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        The person must already have a HireHub account.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleInvite}
                    className="grid gap-4 sm:grid-cols-2"
                  >
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Email Address
                      </label>

                      <div className="relative">
                        <Mail
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />
                        <input
                          type="email"
                          value={email}
                          onChange={event => setEmail(event.target.value)}
                          placeholder="recruiter@example.com"
                          required
                          className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Team Role
                      </label>

                      <select
                        value={role}
                        onChange={event => setRole(event.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="RECRUITER">Recruiter</option>

                        {myRole === 'OWNER' && (
                          <option value="HR_MANAGER">HR Manager</option>
                        )}
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={inviting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        {inviting ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <UserPlus size={17} />
                        )}
                        {inviting ? 'Sending...' : 'Send Invitation'}
                      </button>
                    </div>
                  </form>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="mb-5 text-lg font-bold text-slate-900">
                    Company Members
                  </h2>

                  {members.length === 0 ? (
                    <div className="py-10 text-center">
                      <Users size={35} className="mx-auto text-slate-300" />
                      <p className="mt-3 text-sm text-slate-500">
                        No team members found.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {members.map(member => {
                        const manageable = canManageMember(member)
                        const busy =
                          updatingId === member.id ||
                          removingId === member.id

                        return (
                          <div
                            key={member.id}
                            className="rounded-xl border border-slate-200 p-4"
                          >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {member.user_email}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {member.role.replace('_', ' ')}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    member.status === 'ACTIVE'
                                      ? 'bg-green-100 text-green-800'
                                      : member.status === 'PENDING'
                                        ? 'bg-amber-100 text-amber-800'
                                        : member.status === 'SUSPENDED'
                                          ? 'bg-red-100 text-red-800'
                                          : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {member.status}
                                </span>

                                {manageable && (
                                  <>
                                    <select
                                      value={member.role}
                                      disabled={busy}
                                      onChange={event =>
                                        handleRoleChange(member, event.target.value)
                                      }
                                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 disabled:opacity-50"
                                      aria-label={`Change role for ${member.user_email}`}
                                    >
                                      <option value="RECRUITER">
                                        Recruiter
                                      </option>

                                      {myRole === 'OWNER' && (
                                        <option value="HR_MANAGER">
                                          HR Manager
                                        </option>
                                      )}
                                    </select>

                                    {member.status !== 'PENDING' && (
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => handleStatusChange(member)}
                                        title={
                                          member.status === 'SUSPENDED'
                                            ? 'Reactivate member'
                                            : 'Suspend member'
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                      >
                                        {updatingId === member.id ? (
                                          <Loader2 size={14} className="animate-spin" />
                                        ) : member.status === 'SUSPENDED' ? (
                                          <RefreshCw size={14} />
                                        ) : (
                                          <Ban size={14} />
                                        )}
                                        {member.status === 'SUSPENDED'
                                          ? 'Reactivate'
                                          : 'Suspend'}
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleRemoveMember(member)}
                                      title="Remove member"
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                    >
                                      {removingId === member.id ? (
                                        <Loader2 size={14} className="animate-spin" />
                                      ) : (
                                        <UserMinus size={14} />
                                      )}
                                      Remove
                                    </button>
                                  </>
                                )}

                                {!manageable && member.role === 'OWNER' && (
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                                    <ShieldCheck size={14} />
                                    Company Owner
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>
              </>
            )}

            {!canManageTeam && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-3">
                  <UserCog size={24} className="text-blue-700" />
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Company team access
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      You are a company member. Team invitations and membership
                      management are restricted to owners and HR managers.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default TeamPage