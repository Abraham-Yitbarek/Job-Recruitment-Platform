
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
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
  Building2,
  Send,
  Crown,
  BriefcaseBusiness,
  ArrowUpRight,
  UserRound,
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
        const message = Array.isArray(value)
          ? value.join(' ')
          : typeof value === 'string'
            ? value
            : JSON.stringify(value)

        return `${field}: ${message}`
      })
      .join(' ')
  }

  return error?.message || 'Something went wrong.'
}

function formatRole(value = '') {
  return value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function getStatusStyles(status) {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20'
    case 'SUSPENDED':
      return 'bg-red-50 text-red-700 ring-red-600/20'
    default:
      return 'bg-slate-100 text-slate-600 ring-slate-500/20'
  }
}

function StatCard({ icon: Icon, label, value, description, iconClass }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconClass}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </div>
  )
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

      setSuccess(
        newStatus === 'SUSPENDED'
          ? `${member.user_email} has been suspended.`
          : `${member.user_email} has been reactivated.`
      )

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

  const suspendedMembers = members.filter(
    member => member.status === 'SUSPENDED'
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
        <div className="text-center">
          <Loader2
            size={34}
            className="mx-auto animate-spin text-blue-700"
          />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your team...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Page header */}
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1">
              <BriefcaseBusiness size={13} className="text-blue-700" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                Company Workspace
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
              Team Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your company team, invite new recruiters, and control
              membership permissions from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={loadTeam}
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 lg:self-auto"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Feedback messages */}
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

        {/* Invitations received by the current user */}
        {invitations.length > 0 && (
          <section className="mb-8 overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                  <Mail size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Your Company Invitations
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Review invitations sent to your account.
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                {invitations.length} invitation
                {invitations.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="space-y-3 p-5 sm:p-6">
              {invitations.map(invitation => (
                <div
                  key={invitation.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-slate-50/50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                      <Building2 size={19} />
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {invitation.company_name || 'Company invitation'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Invited as {formatRole(invitation.role)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 sm:shrink-0">
                    <button
                      type="button"
                      disabled={respondingId === invitation.id}
                      onClick={() =>
                        handleInvitationResponse(invitation.id, 'accept')
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                    >
                      {respondingId === invitation.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Accept
                    </button>

                    <button
                      type="button"
                      disabled={respondingId === invitation.id}
                      onClick={() =>
                        handleInvitationResponse(invitation.id, 'decline')
                      }
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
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
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              {invitations.length ? (
                <Mail size={29} />
              ) : (
                <Building2 size={29} />
              )}
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              {invitations.length
                ? 'You have no active company membership yet'
                : 'No company found'}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {invitations.length
                ? 'Accept an invitation above to join a company and access its team workspace.'
                : 'Create your company profile before managing team members and invitations.'}
            </p>

            {!invitations.length && (
              <Link
                to="/employer/company"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
              >
                <Building2 size={17} />
                Create Company Profile
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        ) : (
          <>
            {canManageTeam && (
              <>
                {/* Team overview */}
                <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    icon={Users}
                    label="Total Members"
                    value={members.length}
                    description="Everyone in your company team"
                    iconClass="bg-blue-50 text-blue-700"
                  />

                  <StatCard
                    icon={CheckCircle2}
                    label="Active Members"
                    value={activeMembers.length}
                    description="Members with active access"
                    iconClass="bg-emerald-50 text-emerald-700"
                  />

                  <StatCard
                    icon={Clock}
                    label="Pending"
                    value={pendingMembers.length}
                    description="Memberships awaiting acceptance"
                    iconClass="bg-amber-50 text-amber-700"
                  />

                  <StatCard
                    icon={Ban}
                    label="Suspended"
                    value={suspendedMembers.length}
                    description="Members with suspended access"
                    iconClass="bg-red-50 text-red-700"
                  />
                </div>

                {/* Invite member */}
                <section className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                        <UserPlus size={21} />
                      </div>

                      <div>
                        <h2 className="font-bold text-slate-900">
                          Invite a Team Member
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          Add someone to your company recruitment team.
                        </p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleInvite} className="p-5 sm:p-6">
                    <div className="grid gap-5 lg:grid-cols-[1fr_0.7fr_auto] lg:items-end">
                      <div>
                        <label
                          htmlFor="team-member-email"
                          className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                          Email Address
                        </label>

                        <div className="relative">
                          <Mail
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            id="team-member-email"
                            type="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            placeholder="recruiter@example.com"
                            required
                            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                          />
                        </div>
                        <p className="mt-2 text-xs text-slate-400">
                          The person must already have a HireHub account.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="team-member-role"
                          className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                          Team Role
                        </label>

                        <select
                          id="team-member-role"
                          value={role}
                          onChange={event => setRole(event.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        >
                          <option value="RECRUITER">Recruiter</option>

                          {myRole === 'OWNER' && (
                            <option value="HR_MANAGER">HR Manager</option>
                          )}
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={inviting || !email.trim()}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {inviting ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <Send size={17} />
                        )}
                        {inviting ? 'Sending...' : 'Send Invitation'}
                      </button>
                    </div>
                  </form>
                </section>

                {/* Company members */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <h2 className="font-bold text-slate-900">
                        Company Members
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Manage team roles and access permissions.
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      <Users size={14} />
                      {members.length} member{members.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {members.length === 0 ? (
                    <div className="px-6 py-14 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Users size={25} />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No team members found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Invite your first recruiter to start building your team.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {members.map(member => {
                        const manageable = canManageMember(member)
                        const busy =
                          updatingId === member.id ||
                          removingId === member.id

                        return (
                          <div
                            key={member.id}
                            className="p-5 transition hover:bg-slate-50/70 sm:px-6"
                          >
                            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                  {member.role === 'OWNER' ? (
                                    <Crown size={19} />
                                  ) : (
                                    <UserRound size={20} />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-slate-900">
                                    {member.user_email || 'Team member'}
                                  </p>

                                  <div className="mt-1 flex flex-wrap items-center gap-2">
                                    <span className="text-xs text-slate-500">
                                      {formatRole(member.role)}
                                    </span>

                                    {member.role === 'OWNER' && (
                                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                        <ShieldCheck size={11} />
                                        OWNER
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                                <span
                                  className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyles(member.status)}`}
                                >
                                  <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
                                  {formatRole(member.status)}
                                </span>

                                {manageable && (
                                  <>
                                    <select
                                      value={member.role}
                                      disabled={busy}
                                      onChange={event =>
                                        handleRoleChange(
                                          member,
                                          event.target.value
                                        )
                                      }
                                      className="min-w-[125px] rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-500 disabled:opacity-50"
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
                                        onClick={() =>
                                          handleStatusChange(member)
                                        }
                                        title={
                                          member.status === 'SUSPENDED'
                                            ? 'Reactivate member'
                                            : 'Suspend member'
                                        }
                                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                          member.status === 'SUSPENDED'
                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                            : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                        }`}
                                      >
                                        {updatingId === member.id ? (
                                          <Loader2
                                            size={14}
                                            className="animate-spin"
                                          />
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
                                      onClick={() =>
                                        handleRemoveMember(member)
                                      }
                                      title="Remove member"
                                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      {removingId === member.id ? (
                                        <Loader2
                                          size={14}
                                          className="animate-spin"
                                        />
                                      ) : (
                                        <UserMinus size={14} />
                                      )}
                                      Remove
                                    </button>
                                  </>
                                )}

                                {!manageable && member.role === 'OWNER' && (
                                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700">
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
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <UserCog size={24} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Company team access
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                      You are a company member. Team invitations and membership
                      management are restricted to owners and HR managers.
                      Contact your company owner or HR manager if you need
                      changes to your access.
                    </p>

                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      <BriefcaseBusiness size={13} />
                      Your role: {formatRole(myRole)}
                    </div>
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