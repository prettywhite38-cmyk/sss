import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiLogIn } from 'react-icons/fi'
import './Login.css'

export default function Login() {
  const { user, login, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard')
    }
  }, [user, loading, navigate])

  if (loading) {
    return (
      <div className="login-page">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-icon">B</div>
        </div>
        <h1>Welcome Back</h1>
        <p>Login with Discord to access your dashboard</p>
        <button onClick={login} className="btn btn-primary login-btn">
          <FiLogIn />
          Login with Discord
        </button>
      </div>
    </div>
  )
}
