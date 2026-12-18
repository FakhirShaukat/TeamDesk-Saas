import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LogoBar from '../components/LogoBar'

const ResetPasswordPage = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const { resetPassword, isLoading } = useAuth()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleReset = async (e) => {
    e.preventDefault()
    setLocalError('')
    setSuccessMessage('')

    if (!password) {
      setLocalError('Password is required')
      return
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters')
      return
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match')
      return
    }

    try {
      const response = await resetPassword(token, password)
      if (response.success) {
        setSuccessMessage('Password has been reset successfully!')
        setTimeout(() => {
          navigate('/')
        }, 2000)
      }
    } catch (err) {
      setLocalError(err.message || 'Failed to reset password. Please try again.')
    }
  }

  return (
    <div className='form-details w-full'>
      <LogoBar />
      <div className='login-form flex justify-center pt-2'>
        <div className='form w-96 h-auto p-4 '>
          <div>
            <h1 className='text-4xl leading-tight'>Reset Password</h1>
            <p className='text-center text-gray-400 pt-6 text-sm'>Enter your new password below</p>
          </div>

          {successMessage && (
            <div className='mt-4 p-3 bg-green-100 text-green-700 text-sm rounded-md'>
              {successMessage}
            </div>
          )}

          {localError && (
            <div className='mt-4 p-3 bg-red-100 text-red-700 text-sm rounded-md'>
              {localError}
            </div>
          )}

          <form onSubmit={handleReset} className='mt-6 space-y-4'>
            <div>
              <label className='text-xs'>New Password</label>
              <input
                className='border w-full p-2 focus:outline-none rounded-md text-sm'
                type="password"
                placeholder='Enter new password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label className='text-xs'>Confirm Password</label>
              <input
                className='border w-full p-2 focus:outline-none rounded-md text-sm'
                type="password"
                placeholder='Confirm new password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className='reset-btn text-center mt-6'>
              <button
                type='submit'
                disabled={isLoading}
                className='bg-black p-3 w-full text-white rounded-md text-sm hover:bg-gray-800 disabled:opacity-50'
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>

          <div className='pt-4 text-xs text-center'>
            <a href="/" className='text-gray-400 font-inter hover:text-gray-600'>
              ← Back to login
            </a>
          </div>

        </div>

      </div>
    </div>
  )
}

export default ResetPasswordPage
