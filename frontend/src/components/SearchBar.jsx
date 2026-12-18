import { useState } from 'react'
import { FiChevronDown, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../hooks/useWorkspace'

const Searchbar = () => {
  const [openProfile, setOpenProfile] = useState(false)
  const { user, logout } = useAuth()
  const { memberships, activeOrganizationId, selectOrganization } = useWorkspace()

  return (
    <header className="flex h-[72px] items-center justify-between gap-4 border-b border-[#E2E6EE] bg-white px-5 sm:px-8">
      <div className="relative min-w-0 max-w-[65%]">
        <select
          aria-label="Active organization"
          value={activeOrganizationId || ''}
          onChange={(event) => selectOrganization(event.target.value)}
          className="w-full appearance-none rounded-md border border-[#E2E6EE] bg-white py-2 pl-3 pr-9 text-sm font-medium text-[#19191E] transition-colors hover:border-[#CBD2DE] focus:border-[#1122C6] focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15"
        >
          {memberships.length === 0 && <option value="">No organization</option>}
          {memberships.map(({ organization }) => (
            <option key={organization?._id} value={organization?._id}>
              {organization?.name || 'Organization'}
            </option>
          ))}
        </select>
        <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9096A6]" />
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          aria-label="Open account menu"
          aria-expanded={openProfile}
          onClick={() => setOpenProfile((previous) => !previous)}
          className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#1122C6]/15 ${
            openProfile
              ? 'border-[#1122C6] bg-[#1122C6]/5 text-[#1122C6]'
              : 'border-[#E2E6EE] bg-[#F5F7FA] text-[#19191E] hover:border-[#CBD2DE] hover:bg-[#ECEFF4]'
          }`}
        >
          {(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}
        </button>

        {openProfile && (
          <div className="absolute right-0 top-12 z-20 w-64 rounded-lg border border-[#E2E6EE] bg-white p-4 shadow-[0_8px_24px_rgba(25,25,30,0.08)]">
            <div className="border-b border-[#ECEFF4] pb-3.5">
              <p className="truncate text-sm font-semibold text-[#19191E]">
                {user?.name || 'TeamDesk user'}
              </p>
              <p className="mt-0.5 truncate text-xs text-[#7186A8]">
                {user?.email}
              </p>
            </div>

            <button
              type="button"
              onClick={logout}
              className="mt-3.5 flex w-full items-center gap-2 rounded-md border border-red-200 bg-red-50/60 px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50"
            >
              <FiLogOut className="h-4 w-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default Searchbar