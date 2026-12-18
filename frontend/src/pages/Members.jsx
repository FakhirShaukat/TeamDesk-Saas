import { useEffect, useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Members = () => {
  const { activeOrganization, activeOrganizationId, activeMembership } = useWorkspace()
  const [members, setMembers] = useState([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('member')
  const [inviteLink, setInviteLink] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isOwner = activeMembership?.role === 'owner'
  const canManage = isOwner || activeMembership?.role === 'admin'

  useEffect(() => {
    if (!canManage || !activeOrganizationId) return
    let active = true
    workspaceService.getMembers(activeOrganizationId)
      .then((response) => {
        if (!active) return
        setMembers(response.data || [])
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load team members.')
      })
      .finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [activeOrganizationId, canManage])

  const invite = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setInviteLink('')
    try {
      const response = await workspaceService.inviteMember(activeOrganizationId, { email: email.trim(), role })
      setInviteLink(response.data?.inviteLink || '')
      setEmail('')
      setNotice('Invitation created. Copy and share the invitation link.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create invitation.')
    }
  }

  const changeRole = async (member, nextRole) => {
    const userId = member.user?._id || member.user?.id
    setError('')
    try {
      const response = await workspaceService.updateMemberRole(activeOrganizationId, userId, nextRole)
      setMembers((current) => current.map((item) => item._id === member._id ? { ...item, role: response.data?.role || nextRole } : item))
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not update member role.')
    }
  }

  const removeMember = async (member) => {
    const userId = member.user?._id || member.user?.id
    if (!window.confirm(`Remove ${member.user?.name || member.user?.email} from this organization?`)) return
    setError('')
    try {
      await workspaceService.removeMember(activeOrganizationId, userId)
      setMembers((current) => current.filter((item) => item._id !== member._id))
      setNotice('Member removed.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not remove member.')
    }
  }

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setNotice('Invitation link copied.')
    } catch (copyError) {
      setError(copyError.message || 'Could not copy the invitation link.')
    }
  }

  if (!activeOrganization) return (
    <div className="rounded-lg border border-[#E2E6EE] bg-white px-6 py-8">
      <p className="text-sm text-[#7186A8]">Choose an organization to manage its members.</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10">
      <div className="border-b border-[#E2E6EE] pb-5">
        <p className="text-xs font-medium text-[#7186A8]">{activeOrganization.name}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-[28px]">Members</h1>
        <p className="mt-1 text-sm text-[#9096A6]">Manage who has access to this organization.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-md border border-[#C3D3B2] bg-[#F2F6EC] px-4 py-3 text-sm text-[#707439]">
          {notice}
        </div>
      )}

      {canManage && (
        <form onSubmit={invite} className="rounded-lg border border-[#E2E6EE] bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-[#19191E]">Invite someone</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              aria-label="Invitee email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="min-w-0 flex-1 rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] placeholder:text-[#9096A6] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            />
            <select
              aria-label="Invitation role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button className="rounded-md bg-[#19191E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800">
              Create invite
            </button>
          </div>
          {inviteLink && (
            <div className="mt-3 flex flex-col gap-2 border-t border-[#ECEFF4] pt-3 sm:flex-row">
              <input
                readOnly
                aria-label="Invitation link"
                value={inviteLink}
                className="min-w-0 flex-1 rounded-md border border-[#E2E6EE] bg-[#F5F7FA] px-3 py-2 text-sm text-[#7186A8] focus:outline-none"
              />
              <button
                type="button"
                onClick={copyInvite}
                className="rounded-md border border-[#E2E6EE] bg-white px-4 py-2 text-sm font-medium text-[#19191E] transition-colors hover:bg-[#F5F7FA]"
              >
                Copy link
              </button>
            </div>
          )}
        </form>
      )}

      {!canManage && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Only organization admins and owners can view or invite members.
        </p>
      )}
    </div>
  )
}

export default Members