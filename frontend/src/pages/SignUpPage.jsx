import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import LogoBar from '../components/LogoBar'

const SignUpPage = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { signup, googleLogin, isLoading, error, isAuthenticated } = useAuth()
    const from = location.state?.from
    const destination = from
        ? `${from.pathname || ''}${from.search || ''}${from.hash || ''}`
        : '/dashboard'

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
    })
    const [localError, setLocalError] = useState('')

    // Redirect to dashboard if already logged in
    useEffect(() => {
        if (isAuthenticated) {
            navigate(destination || '/dashboard', { replace: true })
        }
    }, [isAuthenticated, navigate, destination])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSignup = async (e) => {
        e.preventDefault()
        setLocalError('')

        // Validation
        if (!formData.name.trim()) {
            setLocalError('Name is required')
            return
        }
        if (!formData.email.trim()) {
            setLocalError('Email is required')
            return
        }
        if (!formData.password) {
            setLocalError('Password is required')
            return
        }
        if (formData.password.length < 8) {
            setLocalError('Password must be at least 8 characters')
            return
        }

        try {
            await signup(formData.name, formData.email, formData.password)
            // Navigation will happen automatically via useEffect when isAuthenticated changes
        } catch (err) {
            setLocalError(err.message || 'Signup failed. Please try again.')
        }
    }

    // Google Login Handler
    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLocalError('')
            await googleLogin(credentialResponse.credential)
            // Navigation will happen automatically via useEffect when isAuthenticated changes
        } catch (err) {
            setLocalError(err.message || 'Google signup failed. Please try again.')
        }
    }

    const handleGoogleError = () => {
        setLocalError('Google signup failed. Please try again.')
    }

    return (
        <div className='form-details w-full'>
            <LogoBar />
            <div className='login-form flex justify-center pt-2'>
                <div className='form w-96 h-auto p-4 '>
                    <div>
                        <h1 className='text-4xl'>Sign Up</h1>
                        <p className='text-sm pt-4 text-gray-400'>Create new account </p>
                        <div className='google-btn mt-4 flex justify-center'>
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={handleGoogleError}
                            />
                        </div>
                    </div>

                    <div className='divider mt-6 flex justify-center items-center gap-6 '>
                        <div className='w-full border h-0'></div>
                        <div className='text-gray-600 text-sm'>OR</div>
                        <div className='w-full border h-0'></div>
                    </div>

                    {(localError || error) && (
                        <div className='mt-4 p-3 bg-red-100 text-red-700 text-sm rounded-md'>
                            {localError || error}
                        </div>
                    )}

                    <form onSubmit={handleSignup} className='placeholders space-y-2 mt-4 text-sm'>
                        <div>
                            <label className='text-xs'>Full Name</label>
                            <input
                                className='border w-full p-2 focus:outline-none rounded-md'
                                type="text"
                                name="name"
                                placeholder='Enter your name'
                                value={formData.name}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div>
                            <label className='text-xs'>Email</label>
                            <input
                                className='border w-full p-2 focus:outline-none rounded-md'
                                type="email"
                                name="email"
                                placeholder='Enter your email'
                                value={formData.email}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div>
                            <label className='text-xs'>Password</label>
                            <input
                                className='border w-full p-2 focus:outline-none rounded-md'
                                type="password"
                                name="password"
                                placeholder='Enter your password (min 8 characters)'
                                value={formData.password}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className='login-btn text-center mt-8 '>
                            <button
                                type='submit'
                                disabled={isLoading}
                                className='bg-black p-3 w-full text-white rounded-md text-sm hover:bg-gray-800 disabled:opacity-50'
                            >
                                {isLoading ? 'Signing up...' : 'Sign Up'}
                            </button>
                        </div>
                    </form>

                    <div className='pt-4 text-xs'>
                        <p className='text-center text-gray-400 font-inter'>
                            Already have an account? <Link to="/" state={location.state} className='text-blue-600 underline font-inter'>
                                Login
                            </Link>
                        </p>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default SignUpPage
