import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from './Sidebar'
import Searchbar from './SearchBar'
import { useWorkspace } from '../hooks/useWorkspace'

const WorkspaceLayout = () => {
  const { error, refreshOrganizations, activeMembership } = useWorkspace()
  const { logout } = useAuth()
  const isMember = activeMembership?.role === 'member'

  if (isMember) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] text-[#19191E]">
        <header className="flex h-[68px] items-center justify-between border-b border-[#E2E6EE] bg-white px-5 sm:px-8">
          <span className="text-lg font-semibold tracking-tight">TeamDesk</span>
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-[#E2E6EE] px-3 py-2 text-xs font-medium text-[#525B6D] transition-colors hover:bg-[#F5F7FA]"
          >
            Sign out
          </button>
        </header>
        <main className="mx-auto w-full max-w-4xl p-5 sm:p-8">
          {error && (
            <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span>{error}</span>
              <button type="button" onClick={refreshOrganizations} className="font-medium underline">Retry</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    )
  }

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
