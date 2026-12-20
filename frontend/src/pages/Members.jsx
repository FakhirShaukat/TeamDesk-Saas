import { useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Members = () => {
  const { activeOrganization, activeOrganizationId, activeMembership } = useWorkspace()
  const [role, setRole] = useState('member')
  const [inviteLink, setInviteLink] = useState('')
  const [isCreatingInvite, setIsCreatingInvite] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isOwner = activeMembership?.role === 'owner'
  const canManage = isOwner || activeMembership?.role === 'admin'

  const invite = async () => {
    setError('')
    setNotice('')
    setInviteLink('')
    setIsCreatingInvite(true)
    try {
      const response = await workspaceService.inviteMember(activeOrganizationId, { role })
      setInviteLink(response.data?.inviteLink || '')
      setNotice(`Shared invite link created. Anyone with the link can join as a ${role} within 7 days.`)
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create invitation.')
    } finally {
      setIsCreatingInvite(false)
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
        <section className="rounded-lg border border-[#E2E6EE] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#19191E]">Create a shared invite link</h2>
          <p className="mt-1 text-xs leading-5 text-[#7186A8]">
            Share one link with your team. Anyone who signs in can join with the selected role; the link expires after 7 days.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <select
              aria-label="Invitation role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="button"
              onClick={invite}
              disabled={isCreatingInvite}
              className="rounded-md bg-[#19191E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreatingInvite ? 'Creating link…' : 'Create invite link'}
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
        </section>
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