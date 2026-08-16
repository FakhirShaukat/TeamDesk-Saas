import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import LogoBar from '../components/LogoBar'

const ForgetPasswordPage = () => {
  const [email, setEmail] = useState('')
  const [localError, setLocalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const { forgotPassword, isLoading } = useAuth()

  const handleReset = async (e) => {
    e.preventDefault()
    setLocalError('')
    setSuccessMessage('')

    if (!email.trim()) {
      setLocalError('Please enter your email address')
      return
    }

    try {
      const response = await forgotPassword(email)
      if (response.success) {
        setSuccessMessage('Password reset link has been sent to your email. Please check your inbox.')
        setEmail('')
      }
    } catch (err) {
      setLocalError(err.message || 'Failed to send reset email. Please try again.')
    }
  }

  return (
    <div className='form-details w-full'>
      <LogoBar />
      <div className='login-form flex justify-center pt-2'>
        <div className='form w-96 h-auto p-4'>
          <div>
            <h1 className='text-5xl leading-tight'>Forgot your password?</h1>
            <p className='text-center text-gray-400 pt-6 text-sm'>A link will be sent to your email to help you reset your password</p>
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

          <form onSubmit={handleReset} className='mt-6'>
            <div>
              <label className='text-xs'>Email</label>
              <input
                className='border w-full p-2 focus:outline-none rounded-md text-sm'
                type="email"
                placeholder='e.g: johndoe@gmail.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className='sendEmail-btn text-center mt-4 '>
              <button
                type='submit'
                disabled={isLoading}
                className='bg-black p-3 w-full text-white rounded-md text-sm hover:bg-gray-800 disabled:opacity-50'
              >
                {isLoading ? 'Sending...' : 'Send Reset Link'}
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

export default ForgetPasswordPage
