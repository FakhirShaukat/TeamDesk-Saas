import { useEffect, useMemo, useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const statusTabs = [
  { value: 'all', label: 'All tasks' },
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
]

const MyTasks = () => {
  const { activeOrganization, activeOrganizationId } = useWorkspace()
  const [tasks, setTasks] = useState([])
  const [invitedBy, setInvitedBy] = useState(null)
  const [loadedOrganizationId, setLoadedOrganizationId] = useState('')
  const [failedOrganizationId, setFailedOrganizationId] = useState('')
  const [activeStatus, setActiveStatus] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [updatingTaskId, setUpdatingTaskId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!activeOrganizationId) return
    let active = true
    workspaceService.getAssignedTasks(activeOrganizationId)
      .then((response) => {
        if (!active) return
        setTasks(response.data?.tasks || [])
        setInvitedBy(response.data?.invitedBy || null)
        setLoadedOrganizationId(activeOrganizationId)
        setFailedOrganizationId('')
        setError('')
      })
      .catch((requestError) => {
        if (active) {
          setFailedOrganizationId(activeOrganizationId)
          setError(requestError.response?.data?.message || requestError.message || 'Could not load your assigned tasks.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => { active = false }
  }, [activeOrganizationId])

  const visibleTasks = useMemo(
    () => activeStatus === 'all' ? tasks : tasks.filter((task) => task.status === activeStatus),
    [activeStatus, tasks]
  )

  const updateStatus = async (taskId, status) => {
    setError('')
    setUpdatingTaskId(taskId)
    try {
      const response = await workspaceService.updateAssignedTaskStatus(taskId, status)
      setTasks((currentTasks) => currentTasks.map((task) => task._id === taskId ? { ...task, ...response.data } : task))
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not update task status.')
    } finally {
      setUpdatingTaskId('')
    }
  }

  if (!activeOrganization) {
    return (
      <div className="rounded-lg border border-[#E2E6EE] bg-white px-6 py-8">
        <p className="text-sm text-[#7186A8]">Choose an organization to see your assigned tasks.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10">
      <div className="border-b border-[#E2E6EE] pb-5">
        <p className="text-xs font-medium text-[#7186A8]">{activeOrganization.name}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-[28px]">My Tasks</h1>
        <p className="mt-1 text-sm text-[#9096A6]">View your assigned work and update its status.</p>
        <p className="mt-2 text-sm text-[#525B6D]">
          Invited by <span className="font-medium text-[#19191E]">{invitedBy?.name || 'your organization owner'}</span>
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div role="tablist" aria-label="Filter tasks by status" className="flex flex-wrap gap-2">
        {statusTabs.map(({ value, label }) => {
          const count = value === 'all' ? tasks.length : tasks.filter((task) => task.status === value).length
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={activeStatus === value}
              onClick={() => setActiveStatus(value)}
              className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                activeStatus === value
                  ? 'border-[#1122C6] bg-[#1122C6] text-white'
                  : 'border-[#E2E6EE] bg-white text-[#525B6D] hover:bg-[#F5F7FA]'
              }`}
            >
              {label} <span className="ml-1 tabular-nums">{count}</span>
            </button>
          )
        })}
      </div>

      <section className="overflow-hidden rounded-lg border border-[#E2E6EE] bg-white">
        {isLoading || (loadedOrganizationId !== activeOrganizationId && failedOrganizationId !== activeOrganizationId) ? (
          <p className="px-5 py-8 text-sm text-[#7186A8]">Loading your tasks…</p>
        ) : visibleTasks.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-[#9096A6]">
            {tasks.length === 0 ? 'You do not have any assigned tasks yet.' : 'No tasks match this status.'}
          </p>
        ) : (
          <ul className="divide-y divide-[#ECEFF4]">
            {visibleTasks.map((task) => (
              <li key={task._id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-sm font-medium text-[#19191E]">{task.title}</h2>
                  <p className="mt-1 text-xs text-[#7186A8]">{task.project?.name || 'Project'}</p>
                  {task.description && <p className="mt-2 text-sm text-[#525B6D]">{task.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#9096A6]">
                    <span>{task.dueDate ? `Deadline: ${new Date(task.dueDate).toLocaleDateString()}` : 'No deadline set'}</span>
                  </div>
                </div>
                <label className="flex shrink-0 items-center gap-2 text-xs font-medium text-[#7186A8]">
                  Status
                  <select
                    aria-label={`Update status for ${task.title}`}
                    value={task.status}
                    disabled={updatingTaskId === task._id}
                    onChange={(event) => updateStatus(task._id, event.target.value)}
                    className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15 disabled:opacity-60"
                  >
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default MyTasks
