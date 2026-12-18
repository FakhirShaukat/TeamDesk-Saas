import { NavLink, Link } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'
import { assets } from '../assets/assets'
import { FiMessageSquare } from 'react-icons/fi'

const Sidebar = () => {
  const { activeMembership } = useWorkspace()
  const isMember = activeMembership?.role === 'member'
  const allLinks = [
    {
      to: '/dashboard',
      label: 'Overview',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      ),
    },
    {
      to: '/projects',
      label: 'Projects',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      to: '/tasks',
      label: 'Tasks',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </svg>
      ),
    },
    {
      to: '/members',
      label: 'Members',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      to: '/activity',
      label: 'Activity',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
    },
  ]
  const links = isMember
    ? allLinks.filter(({ to }) => to === '/tasks').map((link) => ({ ...link, label: 'My Tasks' }))
    : allLinks

  return (
    <aside className="hidden w-64 shrink-0 border-r border-[#E2E6EE] bg-white p-5 md:sticky md:top-0 md:flex md:h-screen md:flex-col md:overflow-y-auto">
      <Link
        to="/dashboard">
        <img className='w-[120px]' src={assets.logo} alt="" />
      </Link>

      <nav className="space-y-1 mt-6 ">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${isActive
                ? 'bg-[#1122C6]/5 text-[#1122C6]'
                : 'text-[#525B6D] hover:bg-[#F5F7FA] hover:text-[#19191E]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={isActive ? 'text-[#1122C6]' : 'text-[#9096A6] transition-colors group-hover:text-[#19191E]'}>
                  {icon}
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>

        ))}

      </nav>

      <div className="mt-auto border-t border-[#ECEFF4] pt-4 gap-2 flex flex-col">
        <Link to="https://forms.gle/vP3ujAhydBiEymeeA" className="group inline-flex items-center gap-2 rounded-md border border-[#E2E6EE] bg-white px-3 w-full py-2 text-xs font-medium text-[#19191E] transition-colors hover:border-[#CBD2DE] hover:bg-[#F5F7FA]">
          <FiMessageSquare className="h-3.5 w-3.5 shrink-0 text-[#7186A8] transition-colors group-hover:text-[#1122C6]" />
          <span>Help Us Improve</span>
        </Link>
        {!isMember && <Link
          to="/organizations/new"
          className="flex items-center gap-2 rounded-md border border-blue-500 bg-blue-500 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-blue-600 hover:bg-blue-600"
        >
          <svg
            className="h-4 w-4 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Create organization
        </Link>}
      </div>
    </aside>
  )
}

export default Sidebar