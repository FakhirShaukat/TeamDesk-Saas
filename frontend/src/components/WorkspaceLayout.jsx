import { NavLink, Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Searchbar from './SearchBar'
import { useWorkspace } from '../hooks/useWorkspace'

const WorkspaceLayout = () => {
  const { error, refreshOrganizations, activeMembership } = useWorkspace()
  const mobileLinks = activeMembership?.role === 'member'
    ? [['My Tasks', '/tasks']]
    : [
        ['Dashboard', '/dashboard'],
        ['Projects', '/projects'],
        ['Tasks', '/tasks'],
        ['Members', '/members'],
        ['Activity', '/activity'],
      ]

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <Searchbar />
        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          {mobileLinks.map(([label, to]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        {error && (
          <div role="alert" className="mx-5 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 sm:mx-8">
            <span>{error}</span>
            <button type="button" onClick={refreshOrganizations} className="font-medium underline">Retry</button>
          </div>
        )}
        <div className="mx-auto w-full max-w-7xl p-5 sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default WorkspaceLayout
