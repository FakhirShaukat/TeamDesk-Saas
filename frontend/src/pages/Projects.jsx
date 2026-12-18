
import { useEffect, useState } from 'react'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const Projects = () => {
  const { activeOrganization, activeOrganizationId, activeMembership } = useWorkspace()
  const [projects, setProjects] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loadedOrganizationId, setLoadedOrganizationId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const canManage = ['owner', 'admin'].includes(activeMembership?.role)

  useEffect(() => {
    if (!activeOrganizationId) return
    let active = true
    workspaceService.getProjects(activeOrganizationId)
      .then((response) => {
        if (!active) return
        setProjects(response.data || [])
        setLoadedOrganizationId(activeOrganizationId)
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load projects.')
      })
      .finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [activeOrganizationId])

  const createProject = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await workspaceService.createProject(activeOrganizationId, { name: name.trim(), description: description.trim() })
      setProjects((current) => [...current, response.data])
      setName('')
      setDescription('')
      setNotice('Project created.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create project.')
    } finally {
      setIsSaving(false)
    }
  }

  const changeStatus = async (project, status) => {
    setError('')
    try {
      const response = await workspaceService.updateProject(project._id, { status })
      setProjects((current) => current.map((item) => item._id === project._id ? response.data : item))
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not update project.')
    }
  }

  const deleteProject = async (project) => {
    if (!window.confirm(`Delete "${project.name}"?`)) return
    setError('')
    try {
      await workspaceService.deleteProject(project._id)
      setProjects((current) => current.filter((item) => item._id !== project._id))
      setNotice('Project deleted.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not delete project.')
    }
  }

  if (!activeOrganization) return (
    <div className="flex min-h-[45vh] items-center justify-center rounded-xl border border-[#EAEAE4] bg-white p-8 text-center">
      <p className="text-sm text-[#85877F]">Choose or create an organization to manage projects.</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1440px] space-y-7 pb-10">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-[#EAEAE4] pb-7 sm:flex-row sm:items-end">
        <div>
          <div className=" flex items-center gap-2">
            <p className="text-xs font-medium text-[#7186A8]">
              {activeOrganization.name}
            </p>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#19191E] sm:text-[28px]">
            Projects
          </h1>
          <p className="mt-2 text-sm text-[#85877F]">
            Plan, organize, and keep track of your team's work.
          </p>
        </div>
        <div className="text-xs text-[#92938A]">
          <span className="font-medium text-[#555B4E]">{projects.length}</span> projects in workspace
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-[#EBD8D4] bg-[#FBF3F1] px-4 py-3 text-sm text-[#A35448]">
          <span>!</span>{error}
        </div>
      )}
      {notice && (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-[#DCE5D5] bg-[#F3F6EF] px-4 py-3 text-sm text-[#617653]">
          <span>✓</span>{notice}
        </div>
      )}

      {/* Create project */}
      {canManage && (
        <section className="overflow-hidden rounded-xl border border-[#EAEAE4] bg-white">
          <div className="border-b border-[#EEEEEA] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF1E9] text-lg text-[#718066]">
                +
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#34362E]">Create a project</h2>
                <p className="mt-0.5 text-xs text-[#92938A]">Add a new project to your organization.</p>
              </div>
            </div>
          </div>

          <form onSubmit={createProject} className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[1fr_1.5fr_auto] lg:items-end">
            <div>
              <label className="mb-2 block text-xs font-medium text-[#62645A]" htmlFor="project-name">
                Project name <span className="text-[#A35448]">*</span>
              </label>
              <input
                id="project-name"
                aria-label="Project name"
                required
                minLength={3}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Website redesign"
                className="w-full rounded-lg border border-[#E5E6DF] bg-[#FAFAF8] px-3.5 py-3 text-sm text-[#34362E] outline-none transition-colors placeholder:text-[#B0B0A7] focus:border-[#9BAA8E] focus:bg-white focus:ring-2 focus:ring-[#EAF0E5]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[#62645A]" htmlFor="project-description">
                Description
              </label>
              <input
                id="project-description"
                aria-label="Project description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is this project about?"
                className="w-full rounded-lg border border-[#E5E6DF] bg-[#FAFAF8] px-3.5 py-3 text-sm text-[#34362E] outline-none transition-colors placeholder:text-[#B0B0A7] focus:border-[#9BAA8E] focus:bg-white focus:ring-2 focus:ring-[#EAF0E5]"
              />
            </div>

            <button
              disabled={isSaving}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#394334] px-5 py-3 text-sm font-medium text-white transition-all duration-200 hover:bg-[#4A5943] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Creating…' : <><span className="text-lg leading-none">+</span> New project</>}
            </button>
          </form>
        </section>
      )}

      {/* Project list */}
      <section className="overflow-hidden rounded-xl border border-[#EAEAE4] bg-white">

        <div className="flex flex-col justify-between gap-3 border-b border-[#EEEEEA] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-[#303229]">All projects</h2>
            <p className="mt-1 text-xs text-[#92938A]">
              An overview of the work happening across your organization.
            </p>
          </div>
          <span className="w-fit rounded-full border border-[#E7E8E1] bg-[#F8F8F5] px-3 py-1.5 text-[11px] font-medium text-[#77796F]">
            {projects.length} total
          </span>
        </div>

        {isLoading || loadedOrganizationId !== activeOrganizationId ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-4">
                <div className="h-11 w-11 rounded-lg bg-[#F0F0EB]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-[#F0F0EB]" />
                  <div className="h-2.5 w-1/2 rounded bg-[#F5F5F1]" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#F1F3ED] text-2xl text-[#75856B]">
              +
            </div>
            <h3 className="mt-5 text-sm font-semibold text-[#34362E]">Nothing here just yet</h3>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#92938A]">
              {canManage
                ? 'Your workspace is ready for its first project. Create one above to start organizing your team\'s work.'
                : 'There are no projects in this organization yet.'}

            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F0F0EB]">
            {projects.map((project, index) => (
              <li
                key={project._id}
                className="group flex flex-col gap-4 px-5 py-5 transition-colors duration-150 hover:bg-[#FAFAF8] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9EBE3] bg-[#F3F4EF] text-sm font-semibold text-[#718066] transition-colors group-hover:bg-[#E9EDE3]">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#34362E]">
                      {project.name}
                    </h3>
                    <p className="mt-1 max-w-lg truncate text-xs text-[#92938A]">
                      {project.description || 'No description provided'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  {canManage ? (
                    <select
                      aria-label={`Status for ${project.name}`}
                      value={project.status}
                      onChange={(event) => changeStatus(project, event.target.value)}
                      className="min-w-[125px] cursor-pointer rounded-lg border border-[#E5E6DF] bg-white px-3 py-2 text-xs font-medium capitalize text-[#62645A] outline-none transition-colors hover:border-[#B5C0AA] focus:border-[#9BAA8E]"
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>
                  ) : (
                    <span className="rounded-full border border-[#E5E6DF] bg-[#F5F6F2] px-3 py-1.5 text-xs capitalize text-[#718066]">
                      {project.status}
                    </span>
                  )}

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteProject(project)}
                      className="rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-[#A06D65] transition-colors hover:border-[#EBD8D4] hover:bg-[#FBF3F1] hover:text-[#A35448]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Projects
