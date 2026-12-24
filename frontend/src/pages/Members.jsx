import { useEffect, useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Members = () => {
  const { activeOrganization, activeOrganizationId, activeMembership } = useWorkspace()
  const [projectRoster, setProjectRoster] = useState([])
  const [organizationMembers, setOrganizationMembers] = useState([])
  const [selectedProjectMembers, setSelectedProjectMembers] = useState({})
  const [isLoadingProjects, setIsLoadingProjects] = useState(true)
  const [savingProjectId, setSavingProjectId] = useState('')
  const [removingUserId, setRemovingUserId] = useState('')
  const [role, setRole] = useState('member')
  const [inviteLink, setInviteLink] = useState('')
  const [isCreatingInvite, setIsCreatingInvite] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isOwner = activeMembership?.role === 'owner'
  const canManage = isOwner || activeMembership?.role === 'admin'

  useEffect(() => {
    if (!canManage || !activeOrganizationId) return
    let active = true
    Promise.all([
      workspaceService.getProjectRoster(activeOrganizationId),
      workspaceService.getMembers(activeOrganizationId),
    ])
      .then(([projectResponse, memberResponse]) => {
        if (!active) return
        const projects = projectResponse.data || []
        setProjectRoster(projects)
        setOrganizationMembers(memberResponse.data || [])
        setSelectedProjectMembers(Object.fromEntries(
          projects.map((project) => [
            project._id,
            project.members.filter((member) => member.isEnrolled).map((member) => member.user._id),
          ])
        ))
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load project members.')
      })
      .finally(() => { if (active) setIsLoadingProjects(false) })
    return () => { active = false }
  }, [activeOrganizationId, canManage])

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

  const toggleProjectMember = (projectId, userId) => {
    setSelectedProjectMembers((current) => {
      const selected = current[projectId] || []
      const next = selected.includes(userId)
        ? selected.filter((id) => id !== userId)
        : [...selected, userId]
      return { ...current, [projectId]: next }
    })
  }

  const saveProjectMembers = async (projectId) => {
    setError('')
    setNotice('')
    setSavingProjectId(projectId)
    try {
      await workspaceService.updateProjectMembers(projectId, selectedProjectMembers[projectId] || [])
      const response = await workspaceService.getProjectRoster(activeOrganizationId)
      setProjectRoster(response.data || [])
      setNotice('Project members updated.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not update project members.')
    } finally {
      setSavingProjectId('')
    }
  }

  const removeMember = async (membership) => {
    const userId = membership.user?._id
    if (!userId) return
    const memberName = membership.user.name || membership.user.email
    if (!window.confirm(`Remove ${memberName} from ${activeOrganization.name}? They will lose access to this organization.`)) return

    setError('')
    setNotice('')
    setRemovingUserId(userId)
    try {
      await workspaceService.removeMember(activeOrganizationId, userId)
      setOrganizationMembers((current) => current.filter((member) => member.user?._id !== userId))
      setSelectedProjectMembers((current) => Object.fromEntries(
        Object.entries(current).map(([projectId, memberIds]) => [
          projectId,
          memberIds.filter((id) => id !== userId),
        ])
      ))
      setProjectRoster((current) => current.map((project) => ({
        ...project,
        members: project.members.filter((member) => member.user._id !== userId),
      })))
      setNotice(`${memberName} was removed from the organization.`)
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not remove the member.')
    } finally {
      setRemovingUserId('')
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

      {canManage && (
        <section className="overflow-hidden rounded-lg border border-[#E2E6EE] bg-white">
          <div className="border-b border-[#ECEFF4] px-5 py-4">
            <h2 className="text-sm font-semibold text-[#19191E]">Organization members</h2>
            <p className="mt-0.5 text-xs text-[#9096A6]">People with access to this organization.</p>
          </div>
          {organizationMembers.length === 0 ? (
            <p className="px-5 py-6 text-sm text-[#9096A6]">There are no organization members yet.</p>
          ) : (
            <ul className="divide-y divide-[#ECEFF4] px-5">
              {organizationMembers.map((membership) => {
                const userId = membership.user?._id
                if (!userId) return null
                const memberName = membership.user.name || membership.user.email
                return (
                  <li key={userId} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#19191E]">{memberName}</p>
                      <p className="text-xs text-[#9096A6]">{membership.user.email}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded border border-[#E2E6EE] bg-[#F5F7FA] px-2 py-1 text-[11px] capitalize text-[#525B6D]">{membership.role}</span>
                      {isOwner && membership.role !== 'owner' && (
                        <button
                          type="button"
                          onClick={() => removeMember(membership)}
                          disabled={Boolean(removingUserId)}
                          className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {removingUserId === userId ? 'Removing…' : 'Remove'}
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      {canManage && (
        <section className="space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#19191E]">Project members</h2>
            <p className="mt-1 text-xs text-[#7186A8]">
              Enroll organization members in projects. Task assignees are also included in each project roster.
            </p>
          </div>
          {isLoadingProjects ? (
            <div className="rounded-lg border border-[#E2E6EE] bg-white px-5 py-6 text-sm text-[#7186A8]">Loading projects…</div>
          ) : projectRoster.length === 0 ? (
            <div className="rounded-lg border border-[#E2E6EE] bg-white px-5 py-6 text-sm text-[#7186A8]">Create a project to manage its members.</div>
          ) : projectRoster.map((project) => (
            <article key={project._id} className="rounded-lg border border-[#E2E6EE] bg-white p-5">
              <div className="border-b border-[#ECEFF4] pb-3">
                <h3 className="text-sm font-semibold text-[#19191E]">{project.name}</h3>
                {project.description && <p className="mt-1 text-xs text-[#7186A8]">{project.description}</p>}
              </div>

              <div className="py-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#7186A8]">Project roster</h4>
                {project.members.length === 0 ? (
                  <p className="mt-2 text-sm text-[#9096A6]">No members enrolled or assigned to tasks yet.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-[#ECEFF4]">
                    {project.members.map((member) => (
                      <li key={member.user._id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-medium text-[#19191E]">{member.user.name}</p>
                          <p className="text-xs text-[#9096A6]">{member.user.email}</p>
                          {member.invitedBy && (
                            <p className="mt-1 text-xs text-[#7186A8]">Invited by {member.invitedBy.name}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded border border-[#E2E6EE] bg-[#F5F7FA] px-2 py-1 text-[11px] capitalize text-[#525B6D]">{member.role}</span>
                          {member.isEnrolled && <span className="rounded border border-[#C3D3B2] bg-[#F2F6EC] px-2 py-1 text-[11px] text-[#707439]">Enrolled</span>}
                          {member.hasAssignedTasks && <span className="rounded border border-[#1122C6]/20 bg-[#1122C6]/5 px-2 py-1 text-[11px] text-[#1122C6]">Task assignee</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-[#ECEFF4] pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#7186A8]">Enroll organization members</h4>
                {organizationMembers.length === 0 ? (
                  <p className="mt-2 text-sm text-[#9096A6]">There are no organization members to enroll.</p>
                ) : (
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {organizationMembers.map((membership) => {
                      const userId = membership.user?._id
                      if (!userId) return null
                      const checked = (selectedProjectMembers[project._id] || []).includes(userId)
                      return (
                        <label key={userId} className="flex cursor-pointer items-center gap-2 rounded-md border border-[#ECEFF4] px-3 py-2 text-sm text-[#525B6D] hover:bg-[#F8F9FB]">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProjectMember(project._id, userId)}
                            className="h-4 w-4 accent-[#1122C6]"
                          />
                          <span>{membership.user.name || membership.user.email}</span>
                          <span className="ml-auto text-[11px] capitalize text-[#9096A6]">{membership.role}</span>
                        </label>
                      )
                    })}
                  </div>
                )}
                <button
                  type="button"
                  disabled={savingProjectId === project._id}
                  onClick={() => saveProjectMembers(project._id)}
                  className="mt-3 rounded-md border border-[#E2E6EE] bg-white px-4 py-2 text-xs font-medium text-[#19191E] transition-colors hover:bg-[#F5F7FA] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProjectId === project._id ? 'Saving…' : 'Save project members'}
                </button>
              </div>
            </article>
          ))}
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