import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const AddOrganization = () => {
  const [name, setName] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const { refreshOrganizations, selectOrganization } = useWorkspace()
  const navigate = useNavigate()

  const createOrganization = async (event) => {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      const response = await workspaceService.createOrganization(name.trim())
      await refreshOrganizations()
      selectOrganization(response.data?._id)
      navigate('/dashboard')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create organization.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl pb-10">
      <Link
        to="/dashboard"
        className="text-xs font-medium text-[#1122C6] hover:underline"
      >
        ← Back to dashboard
      </Link>

      <section className="mt-4 rounded-lg border border-[#E2E6EE] bg-white p-6 sm:p-8">
        <p className="text-xs font-medium text-[#7186A8]">Get started</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#19191E]">
          Create an organization
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-[#9096A6]">
          Organizations keep your team's projects and members together.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={createOrganization} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="organization-name"
              className="mb-1.5 block text-xs font-medium text-[#19191E]"
            >
              Organization name
            </label>
            <input
              id="organization-name"
              required
              minLength={2}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Acme Studio"
              className="w-full rounded-md border border-[#E2E6EE] bg-white px-3 py-2 text-sm text-[#19191E] placeholder:text-[#9096A6] transition-colors focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
            />
          </div>
          <button
            disabled={isSaving}
            className="w-full rounded-md bg-[#19191E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? 'Creating…' : 'Create organization'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default AddOrganization