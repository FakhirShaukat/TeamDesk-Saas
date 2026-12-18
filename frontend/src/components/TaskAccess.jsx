import { useWorkspace } from '../hooks/useWorkspace'
import MyTasks from '../pages/MyTasks'
import Tasks from '../pages/Tasks'

const TaskAccess = () => {
  const { activeMembership, isLoading } = useWorkspace()

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading your workspace…</div>
  }

  return activeMembership?.role === 'member' ? <MyTasks /> : <Tasks />
}

export default TaskAccess
