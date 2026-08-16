import { useState } from 'react'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { AuthProvider } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import Dashboard from './pages/Dashboard'
import ForgetPasswordPage from './pages/ForgetPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

import './App.css'

function App() {

  return (
    <GoogleOAuthProvider clientId="251572337257-6659ncmp6sthf0fiphkume60viml05mk.apps.googleusercontent.com">
      <AuthProvider>
        <Router>
          <Routes>
            <Route path='/' element={<LoginPage/>} ></Route>
            <Route path='/signup' element={<SignUpPage/>} ></Route>
            <Route path='/forget' element={<ForgetPasswordPage/>} ></Route>
            <Route path='/reset-password/:token' element={<ResetPasswordPage/>} ></Route>
            <Route path='/dashboard' element={<Dashboard/>} ></Route>
          </Routes>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>

  )
}

export default App
