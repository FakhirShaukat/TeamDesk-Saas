import { useEffect, useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Activity = () => {
  const { activeOrganization, activeOrganizationId } = useWorkspace()
  const [activities, setActivities] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!activeOrganizationId) {
      return
    }
    let active = true
    const loadActivities = async () => {
      setIsLoading(true)
      setError('')
      try {
        const response = await workspaceService.getActivities(activeOrganizationId)
        if (active) setActivities(response.data || [])
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load activity.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    loadActivities()
    return () => { active = false }
  }, [activeOrganizationId])

  if (!activeOrganization) return (
    <div className="rounded-lg border border-[#E2E6EE] bg-white px-6 py-8">
      <p className="text-sm text-[#7186A8]">Choose an organization to view its activity.</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10">
      <div className="border-b border-[#E2E6EE] pb-5">
        <p className="text-xs font-medium text-[#7186A8]">{activeOrganization.name}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-[28px]">Activity</h1>
        <p className="mt-1 text-sm text-[#9096A6]">A timeline of the latest changes in your organization.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="rounded-lg border border-[#E2E6EE] bg-white p-5 sm:p-7">
        {isLoading ? (
          <p className="text-sm text-[#7186A8]">Loading activity…</p>
        ) : activities.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#9096A6]">No activity to show yet.</p>
        ) : (
          <ol>
            {activities.map((activity) => (
              <li
                key={activity._id}
                className="group relative border-l border-[#ECEFF4] pb-6 pl-6 last:border-transparent last:pb-0"
              >
                <span className="absolute -left-[5.5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#7186A8] bg-white ring-4 ring-white group-first:border-[#1122C6] group-first:bg-[#1122C6]" />
                <p className="text-sm font-medium leading-5 text-[#19191E]">{activity.description}</p>
                <p className="mt-1 text-xs text-[#9096A6] tabular-nums">
                  <span className="font-medium text-[#7186A8]">
                    {activity.user?.name || 'A team member'}
                  </span>
                  <span className="mx-1.5">·</span>
                  {new Date(activity.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

export default Activity