import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'
import workspaceService from '../services/workspaceService'

const AcceptInvitationPage = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const { refreshOrganizations, selectOrganization } = useWorkspace()
  const [isAccepting, setIsAccepting] = useState(false)
  const [error, setError] = useState('')

  const acceptInvitation = async () => {
    setError('')
    setIsAccepting(true)
    try {
      const response = await workspaceService.acceptInvitation(token)
      await refreshOrganizations()
      const organization = response.data?.organization
      const organizationId = typeof organization === 'object' ? organization?._id : organization
      if (organizationId) selectOrganization(organizationId)
      navigate('/tasks')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not accept this invitation.')
    } finally {
      setIsAccepting(false)
    }
  }

  return (
    <section className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-sm font-semibold text-indigo-600">TEAM INVITATION</p>
      <h1 className="mt-2 text-2xl font-semibold">Join your team on TeamDesk</h1>
      <p className="mt-2 text-sm text-slate-500">Accept the invitation to access your organization’s workspace.</p>
      {error && <div role="alert" className="mt-5 rounded-lg bg-rose-50 p-3 text-left text-sm text-rose-700">{error}</div>}
      <button onClick={acceptInvitation} disabled={isAccepting} className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
        {isAccepting ? 'Joining…' : 'Accept invitation'}
      </button>
      <Link to="/dashboard" className="mt-4 inline-block text-sm text-slate-500 hover:text-slate-700">Back to dashboard</Link>
    </section>
  )
}

export default AcceptInvitationPage
