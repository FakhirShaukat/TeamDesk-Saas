import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Dashboard = () => {
  const { user } = useAuth()
  const { activeOrganization, activeOrganizationId, isLoading: isWorkspaceLoading } = useWorkspace()
  const [projects, setProjects] = useState([])
  const [activities, setActivities] = useState([])
  const [taskCount, setTaskCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!activeOrganizationId) {
      return
    }

    let active = true
    const loadDashboard = async () => {
      setIsLoading(true)
      setError('')
      try {
        const [projectResponse, activityResponse] = await Promise.all([
          workspaceService.getProjects(activeOrganizationId),
          workspaceService.getActivities(activeOrganizationId),
        ])
        const nextProjects = projectResponse.data || []
        const counts = await Promise.all(nextProjects.map(async (project) => {
          const taskResponse = await workspaceService.getTasks(project._id)
          return taskResponse.data?.length || 0
        }))
        if (active) {
          setProjects(nextProjects)
          setActivities((activityResponse.data || []).slice(0, 5))
          setTaskCount(counts.reduce((total, count) => total + count, 0))
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load your dashboard.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    loadDashboard()
    return () => { active = false }
  }, [activeOrganizationId])

  if (isWorkspaceLoading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-sm text-[#7186A8]">Loading your workspace…</p>
    </div>
  )

  if (!activeOrganization) {
    return (
      <section className="rounded-lg border border-[#E2E6EE] bg-white p-8 sm:p-12">
        <div className="max-w-lg">
          <p className="text-xs font-medium text-[#7186A8]">Teamdesk Workspace</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-3xl">
            Create your organization
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-[#9096A6]">
            Bring your people, projects, and everyday work into one organized space. Create your organization to get started.
          </p>
          <Link
            to="/organizations/new"
            className="mt-6 inline-flex items-center rounded-md bg-[#19191E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            Create organization
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E6EE] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7186A8]">
            {activeOrganization.name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-[28px]">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="mt-1 text-sm text-[#9096A6]">
            Here's what's happening across your workspace.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Overview statistics */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total projects', value: projects.length, detail: 'Across your workspace' },
          { label: 'Total tasks', value: taskCount, detail: 'Tasks in all projects' },
          { label: 'Recent updates', value: activities.length, detail: 'Latest team activities' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-[#E2E6EE] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#7186A8]">{stat.label}</p>
            <p className="mt-3 text-3xl font-semibold leading-none tracking-tight text-[#19191E] tabular-nums">
              {isLoading ? '—' : stat.value}
            </p>
            <p className="mt-2 text-xs text-[#9096A6]">{stat.detail}</p>
          </div>
        ))}
      </section>

      {/* Main dashboard content */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">

        {/* Projects */}
        <section className="overflow-hidden rounded-lg border border-[#E2E6EE] bg-white">
          <div className="flex items-center justify-between border-b border-[#ECEFF4] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#19191E]">Projects</h2>
              <p className="mt-0.5 text-xs text-[#9096A6]">Your workspace projects</p>
            </div>
            <Link
              to="/projects"
              className="text-xs font-medium text-[#1122C6] hover:underline"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <p className="px-5 py-8 text-sm text-[#7186A8]">Loading projects…</p>
          ) : projects.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-medium text-[#19191E]">No projects yet</p>
              <p className="mt-1 text-xs text-[#9096A6]">
                Your projects will appear here once created.
              </p>
              <Link
                className="mt-3 inline-block text-xs font-medium text-[#1122C6] hover:underline"
                to="/projects"
              >
                Create your first project
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#ECEFF4]">
              {projects.slice(0, 5).map((project) => (
                <li
                  key={project._id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#F5F7FA]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#19191E]">
                      {project.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9096A6]">Workspace project</p>
                  </div>
                  <span className="shrink-0 rounded border border-[#C3D3B2] bg-[#F2F6EC] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#707439]">
                    {project.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent activity */}
        <section className="overflow-hidden rounded-lg border border-[#E2E6EE] bg-white">
          <div className="flex items-center justify-between border-b border-[#ECEFF4] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#19191E]">Recent activity</h2>
              <p className="mt-0.5 text-xs text-[#9096A6]">Latest workspace updates</p>
            </div>
            <Link
              to="/activity"
              className="text-xs font-medium text-[#1122C6] hover:underline"
            >
              View all
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-medium text-[#19191E]">No activity yet</p>
              <p className="mt-1 text-xs text-[#9096A6]">
                Team updates will show up here.
              </p>
            </div>
          ) : (
            <ul className="px-5">
              {activities.map((activity, index) => (
                <li
                  key={activity._id}
                  className="flex gap-3 border-b border-[#ECEFF4] py-4 last:border-0"
                >
                  <div className="flex flex-col items-center">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E2E6EE] bg-[#F5F7FA] text-[11px] font-medium text-[#7186A8]">
                      {activity.user?.name?.charAt(0)?.toUpperCase() || 'T'}
                    </div>
                    {index !== activities.length - 1 && (
                      <div className="mt-2 h-full min-h-[12px] w-px bg-[#ECEFF4]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-sm leading-5 text-[#19191E]">
                      {activity.description}
                    </p>
                    <p className="mt-1 text-xs text-[#9096A6]">
                      <span className="font-medium text-[#7186A8]">
                        {activity.user?.name || 'A team member'}
                      </span>
                      <span className="mx-1.5">·</span>
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

      </div>
    </div>
  )
}

export default Dashboard