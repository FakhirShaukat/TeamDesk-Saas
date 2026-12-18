import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { AuthProvider } from './context/AuthContext'
import { WorkspaceProvider } from './context/WorkspaceContext'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import Dashboard from './pages/Dashboard'
import ForgetPasswordPage from './pages/ForgetPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import Projects from './pages/Projects'
import Members from './pages/Members'
import Activity from './pages/Activity'
import AddOrganization from './pages/AddOrganization'
import AcceptInvitationPage from './pages/AcceptInvitationPage'
import ProtectedRoute from './components/ProtectedRoute'
import ManagerRoute from './components/ManagerRoute'
import TaskAccess from './components/TaskAccess'
import WorkspaceLayout from './components/WorkspaceLayout'
import './App.css'

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '251572337257-6659ncmp6sthf0fiphkume60viml05mk.apps.googleusercontent.com'
  const application = (
    <AuthProvider>
      <WorkspaceProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forget" element={<ForgetPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<WorkspaceLayout />}>
                <Route path="/dashboard" element={<ManagerRoute><Dashboard /></ManagerRoute>} />
                <Route path="/projects" element={<ManagerRoute><Projects /></ManagerRoute>} />
                <Route path="/tasks" element={<TaskAccess />} />
                <Route path="/members" element={<ManagerRoute><Members /></ManagerRoute>} />
                <Route path="/activity" element={<ManagerRoute><Activity /></ManagerRoute>} />
                <Route path="/organizations/new" element={<ManagerRoute><AddOrganization /></ManagerRoute>} />
                <Route path="/invite/:token" element={<AcceptInvitationPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </WorkspaceProvider>
    </AuthProvider>
  )

  return googleClientId
    ? <GoogleOAuthProvider clientId={googleClientId}>{application}</GoogleOAuthProvider>
    : application
}

export default App
