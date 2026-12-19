import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">Loading your workspace…</div>
  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/" state={{ from: location }} replace />
}

export default ProtectedRoute
