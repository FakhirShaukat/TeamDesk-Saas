import { useEffect, useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Tasks = () => {
  const { activeOrganization, activeOrganizationId, activeMembership } = useWorkspace()
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [loadedProjectId, setLoadedProjectId] = useState('')
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const canManage = ['owner', 'admin'].includes(activeMembership?.role)

  useEffect(() => {
    if (!activeOrganizationId) {
      return
    }
    let active = true
    workspaceService.getProjects(activeOrganizationId)
      .then((response) => {
        if (!active) return
        const nextProjects = response.data || []
        setProjects(nextProjects)
        setSelectedProjectId((current) => nextProjects.some((project) => project._id === current) ? current : nextProjects[0]?._id || '')
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load projects.')
      })
    return () => { active = false }
  }, [activeOrganizationId])

  useEffect(() => {
    if (!selectedProjectId) return
    let active = true
    workspaceService.getTasks(selectedProjectId)
      .then((response) => {
        if (!active) return
        setTasks(response.data || [])
        setLoadedProjectId(selectedProjectId)
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load tasks.')
      })
      .finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [selectedProjectId])

  useEffect(() => {
    if (!canManage || !activeOrganizationId) {
      return
    }
    let active = true
    workspaceService.getMembers(activeOrganizationId)
      .then((response) => { if (active) setMembers(response.data || []) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load members.') })
    return () => { active = false }
  }, [activeOrganizationId, canManage])

  const createTask = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      const response = await workspaceService.createTask(selectedProjectId, {
        title: title.trim(),
        description: description.trim(),
        priority,
        ...(dueDate ? { dueDate } : {}),
      })
      setTasks((current) => [...current, response.data])
      setTitle('')
      setDescription('')
      setPriority('medium')
      setDueDate('')
      setNotice('Task created.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create task.')
    }
  }

  const updateTask = async (taskId, updates) => {
    setError('')
    try {
      const response = await workspaceService.updateTask(taskId, updates)
      setTasks((current) => current.map((task) => task._id === taskId ? response.data : task))
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not update task.')
    }
  }

  const assignTask = async (taskId, assignedTo) => {
    setError('')
    try {
      const response = await workspaceService.assignTask(taskId, assignedTo)
      setTasks((current) => current.map((task) => task._id === taskId ? { ...task, assignedTo: response.data?.assignedTo || assignedTo } : task))
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not assign task.')
    }
  }

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return
    setError('')
    try {
      await workspaceService.deleteTask(task._id)
      setTasks((current) => current.filter((item) => item._id !== task._id))
      setNotice('Task deleted.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not delete task.')
    }
  }

  if (!activeOrganization) return (
    <div className="rounded-lg border border-[#E2E6EE] bg-white px-6 py-8">
      <p className="text-sm text-[#7186A8]">Choose or create an organization to manage tasks.</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E6EE] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7186A8]">{activeOrganization.name}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-[28px]">Tasks</h1>
          <p className="mt-1 text-sm text-[#9096A6]">Keep track of what needs to get done.</p>
        </div>
        <select
          aria-label="Choose project"
          value={selectedProjectId}
          onChange={(event) => setSelectedProjectId(event.target.value)}
          className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15 sm:min-w-[200px]"
        >
          {projects.length === 0 && <option value="">No projects</option>}
          {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
        </select>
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

      {canManage && selectedProjectId && (
        <form onSubmit={createTask} className="rounded-lg border border-[#E2E6EE] bg-white p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <input
              aria-label="Task title"
              required
              minLength={3}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Task title"
              className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] placeholder:text-[#9096A6] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            />
            <input
              aria-label="Task description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Description (optional)"
              className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] placeholder:text-[#9096A6] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            />
            <select
              aria-label="Task priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
            <input
              aria-label="Task due date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            />
          </div>
          <button className="mt-4 rounded-md bg-[#19191E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800">
            Add task
          </button>
        </form>
      )}

      <section className="overflow-hidden rounded-lg border border-[#E2E6EE] bg-white">
        {projects.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-[#9096A6]">Create a project before adding tasks.</p>
        ) : isLoading || loadedProjectId !== selectedProjectId ? (
          <p className="px-5 py-8 text-sm text-[#7186A8]">Loading tasks…</p>
        ) : tasks.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-[#9096A6]">No tasks in this project yet.</p>
        ) : (
          <ul className="divide-y divide-[#ECEFF4]">
            {tasks.map((task) => {
              const assignedUserId = typeof task.assignedTo === 'object' ? task.assignedTo?._id : task.assignedTo
              return (
                <li
                  key={task._id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[#F5F7FA] lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0">
                    <h2 className="text-sm font-medium text-[#19191E]">{task.title}</h2>
                    <p className="mt-0.5 text-xs leading-5 text-[#7186A8]">{task.description || 'No description'}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#9096A6]">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium capitalize ${
                          task.priority === 'high'
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : task.priority === 'low'
                              ? 'border-[#C3D3B2] bg-[#F2F6EC] text-[#707439]'
                              : 'border-[#E2E6EE] bg-[#F5F7FA] text-[#7186A8]'
                        }`}
                      >
                        {task.priority} priority
                      </span>
                      {task.dueDate && (
                        <span className="tabular-nums">
                          Due {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {canManage && (
                      <>
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(event) => updateTask(task._id, { status: event.target.value })}
                          className="rounded-md border border-[#E2E6EE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
                        >
                          <option value="todo">To do</option>
                          <option value="in-progress">In progress</option>
                          <option value="completed">Completed</option>
                        </select>
                        <select
                          aria-label={`Assignee for ${task.title}`}
                          value={assignedUserId || ''}
                          onChange={(event) => assignTask(task._id, event.target.value)}
                          className="max-w-40 rounded-md border border-[#E2E6EE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#19191E] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
                        >
                          <option value="">Unassigned</option>
                          {members.map(({ user }) => (
                            <option key={user?._id} value={user?._id}>{user?.name || user?.email}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteTask(task)}
                          className="rounded-md border border-transparent px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {!canManage && (
                      <span
                        className={`rounded border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                          task.status === 'completed'
                            ? 'border-[#C3D3B2] bg-[#F2F6EC] text-[#707439]'
                            : task.status === 'in-progress'
                              ? 'border-[#1122C6]/20 bg-[#1122C6]/5 text-[#1122C6]'
                              : 'border-[#E2E6EE] bg-[#F5F7FA] text-[#7186A8]'
                        }`}
                      >
                        {task.status?.replace('-', ' ')}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Tasks