import { Navigate } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'

const ManagerRoute = ({ children }) => {
  const { activeMembership, isLoading } = useWorkspace()

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading your workspace…</div>
  }

  if (activeMembership?.role === 'member') {
    return <Navigate to="/tasks" replace />
  }

  return children
}

export default ManagerRoute
