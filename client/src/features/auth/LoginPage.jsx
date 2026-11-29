import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import AuthLayout from '../../components/layout/AuthLayout.jsx'
import { getApiErrorMessage } from '../../services/api/apiClient.js'

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const redirectTo = location.state?.from?.pathname || '/dashboard'

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await login({ email, password })
      navigate(redirectTo, { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to sign in. Check your credentials.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      brandMessage="Your academic life, in rhythm."
      formLabelledBy="login-title"
      showPreview
    >
      <div className="login-card">
        <h2 id="login-title">Welcome back</h2>
        <p className="login-card__intro">Continue your journey.</p>

        <form className="login-fields" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              autoComplete="current-password"
              id="password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
          </div>

          <div className="login-card__forgot">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          <button
            className="memphis-button login-card__submit"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="auth-card__footnote">
          Don&apos;t have an account? <Link to="/register">Create account</Link>
        </p>
      </div>
    </AuthLayout>
  )
}
