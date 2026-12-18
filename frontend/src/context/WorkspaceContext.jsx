import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import workspaceService from '../services/workspaceService'
import WorkspaceContext from './workspaceContextObject'

export const WorkspaceProvider = ({ children }) => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth()
  const [memberships, setMemberships] = useState([])
  const [activeOrganizationId, setActiveOrganizationId] = useState(() => localStorage.getItem('teamdesk-org'))
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshOrganizations = useCallback(async () => {
    try {
      const response = await workspaceService.getOrganizations()
      const nextMemberships = response.data || []
      setError('')
      setMemberships(nextMemberships)
      setActiveOrganizationId((currentId) => {
        const stillAvailable = nextMemberships.some(({ organization }) => organization?._id === currentId)
        const nextId = stillAvailable ? currentId : nextMemberships[0]?.organization?._id || ''
        if (nextId) localStorage.setItem('teamdesk-org', nextId)
        else localStorage.removeItem('teamdesk-org')
        return nextId
      })
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not load organizations.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAuthLoading) return
    if (!isAuthenticated) {
      localStorage.removeItem('teamdesk-org')
      return
    }
    let active = true
    workspaceService.getOrganizations()
      .then((response) => {
        if (!active) return
        const nextMemberships = response.data || []
        setError('')
        setMemberships(nextMemberships)
        setActiveOrganizationId((currentId) => {
          const stillAvailable = nextMemberships.some(({ organization }) => organization?._id === currentId)
          const nextId = stillAvailable ? currentId : nextMemberships[0]?.organization?._id || ''
          if (nextId) localStorage.setItem('teamdesk-org', nextId)
          else localStorage.removeItem('teamdesk-org')
          return nextId
        })
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load organizations.')
      })
      .finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [isAuthenticated, isAuthLoading])

  const selectOrganization = useCallback((organizationId) => {
    setActiveOrganizationId(organizationId)
    if (organizationId) localStorage.setItem('teamdesk-org', organizationId)
    else localStorage.removeItem('teamdesk-org')
  }, [])

  const availableMemberships = useMemo(() => isAuthenticated ? memberships : [], [isAuthenticated, memberships])
  const activeMembership = availableMemberships.find(({ organization }) => organization?._id === activeOrganizationId) || null
  const value = useMemo(() => ({
    memberships: availableMemberships,
    activeMembership,
    activeOrganization: activeMembership?.organization || null,
    activeOrganizationId,
    selectOrganization,
    refreshOrganizations,
    isLoading,
    error,
  }), [availableMemberships, activeMembership, activeOrganizationId, isLoading, error, refreshOrganizations, selectOrganization])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
