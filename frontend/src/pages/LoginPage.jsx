import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import LogoBar from '../components/LogoBar'

const LoginPage = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { login, googleLogin, isLoading, error, isAuthenticated } = useAuth()
    const from = location.state?.from
    const destination = from
        ? `${from.pathname || ''}${from.search || ''}${from.hash || ''}`
        : '/dashboard'

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [localError, setLocalError] = useState('')

    // Redirect to dashboard if already logged in
    useEffect(() => {
        if (isAuthenticated) {
            navigate(destination || '/dashboard', { replace: true })
        }
    }, [isAuthenticated, navigate, destination])

    const handleLogin = async (e) => {
        e.preventDefault()
        setLocalError('')

        try {
            await login(email, password)
            // Navigation will happen automatically via useEffect when isAuthenticated changes
        } catch (err) {
            setLocalError(err.message || 'Login failed. Please try again.')
        }
    }

    // Google Login Handler
    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLocalError('')
            await googleLogin(credentialResponse.credential)
            // Navigation will happen automatically via useEffect when isAuthenticated changes
        } catch (err) {
            setLocalError(err.message || 'Google login failed. Please try again.')
        }
    }

    const handleGoogleError = () => {
        setLocalError('Google login failed. Please try again.')
    }

    return (
        <div className='form-details w-full'>
            <LogoBar />
            <div className='login-form flex justify-center pt-2'>
                <div className='form w-96 h-auto p-4 '>
                    <div>
                        <h1 className='text-4xl'>Login</h1>
                        <p className='text-sm pt-4 text-gray-400'>Hi, Welcome back </p>
                        <div className='google-btn mt-4 flex justify-center'>
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={handleGoogleError}
                                
                            />
                        </div>
                    </div>

                    <div className='divider mt-6 flex justify-center items-center gap-6 '>
                        <div className='w-full border h-0'></div>
                        <div className='text-gray-400 text-xs '>OR</div>
                        <div className='w-full border h-0'></div>
                    </div>

                    {(localError || error) && (
                        <div className='mt-4 p-3 bg-red-100 text-red-700 text-sm rounded-md'>
                            {localError || error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className='placeholders space-y-4 mt-6 text-sm'>
                        <div>
                            <label className='text-xs'>Email</label>
                            <input
                                className='border w-full p-2 focus:outline-none rounded-md'
                                type="email"
                                placeholder='e.g: johndoe@gmail.com'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div>
                            <label className='text-xs'>Password</label>
                            <input
                                className='border w-full p-2 focus:outline-none rounded-md'
                                type="password"
                                placeholder='Enter your password'
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className='flex justify-between items-center text-xs'>
                            <p className='text-gray-600'>
                                <input type="checkbox" disabled={isLoading} /> Remember me
                            </p>
                            <Link to="/forget" className='text-blue-600 underline font-inter'>
                                Forgot Password?
                            </Link>
                        </div>
                        <div className='login-btn text-center mt-8 '>
                            <button
                                type='submit'
                                disabled={isLoading}
                                className='bg-black p-3 w-full text-white rounded-md text-sm hover:bg-gray-800 disabled:opacity-50'
                            >
                                {isLoading ? 'Logging in...' : 'Login'}
                            </button>
                        </div>
                    </form>

                    <div className='pt-4 text-xs font-inter'>
                        <p className='text-center text-gray-400'>
                            Not registered yet? <Link to="/signup" state={location.state} className='text-blue-600 underline font-inter'>
                                Create an account
                            </Link>
                        </p>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default LoginPage
