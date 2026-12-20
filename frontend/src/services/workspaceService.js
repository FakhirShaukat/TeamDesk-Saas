import apiClient from './apiClient'

const dataFrom = (response) => response.data

const workspaceService = {
  getOrganizations: async () => dataFrom(await apiClient.get('/orgs')),
  createOrganization: async (name) => dataFrom(await apiClient.post('/orgs', { name })),

  getProjects: async (orgId) => dataFrom(await apiClient.get(`/orgs/${orgId}/projects`)),
  getProjectRoster: async (orgId) => dataFrom(await apiClient.get(`/orgs/${orgId}/projects/roster`)),
  createProject: async (orgId, project) => dataFrom(await apiClient.post(`/orgs/${orgId}/projects`, project)),
  updateProjectMembers: async (projectId, memberIds) => dataFrom(await apiClient.patch(`/projects/${projectId}/members`, { memberIds })),
  updateProject: async (projectId, updates) => dataFrom(await apiClient.patch(`/projects/${projectId}`, updates)),
  deleteProject: async (projectId) => dataFrom(await apiClient.delete(`/projects/${projectId}`)),

  getTasks: async (projectId) => dataFrom(await apiClient.get(`/projects/${projectId}/tasks`)),
  getAssignedTasks: async (orgId) => dataFrom(await apiClient.get(`/orgs/${orgId}/tasks/assigned`)),
  updateAssignedTaskStatus: async (taskId, status) => dataFrom(await apiClient.patch(`/tasks/${taskId}/status`, { status })),
  createTask: async (projectId, task) => dataFrom(await apiClient.post(`/projects/${projectId}/tasks`, task)),
  updateTask: async (taskId, updates) => dataFrom(await apiClient.patch(`/tasks/${taskId}`, updates)),
  assignTask: async (taskId, assignedTo) => dataFrom(await apiClient.patch(`/tasks/${taskId}/assign`, { assignedTo })),
  deleteTask: async (taskId) => dataFrom(await apiClient.delete(`/tasks/${taskId}`)),

  getMembers: async (orgId) => dataFrom(await apiClient.get(`/orgs/${orgId}/members`)),
  updateMemberRole: async (orgId, userId, role) => dataFrom(await apiClient.patch(`/orgs/${orgId}/members/${userId}`, { role })),
  removeMember: async (orgId, userId) => dataFrom(await apiClient.delete(`/orgs/${orgId}/members/${userId}`)),
  inviteMember: async (orgId, invitation) => dataFrom(await apiClient.post(`/orgs/${orgId}/invite`, invitation)),
  acceptInvitation: async (token) => dataFrom(await apiClient.post(`/invitations/${token}/accept`)),

  getActivities: async (orgId) => dataFrom(await apiClient.get(`/orgs/${orgId}/activity`)),
}

export default workspaceService
