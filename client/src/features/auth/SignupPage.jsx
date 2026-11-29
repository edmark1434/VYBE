import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import AuthLayout from '../../components/layout/AuthLayout.jsx'
import { getApiErrorMessage } from '../../services/api/apiClient.js'

export default function SignupPage() {
  const { isAuthenticated, register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!agreeToTerms) {
      setError('Please agree to the terms to create an account.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({ fullName, email, password })
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not create your account.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      brandMessage="Make room for better learning."
      brandDescription="Keep everything organized and stay ahead."
      formLabelledBy="signup-title"
    >
      <div className="login-card signup-card">
        <h2 id="signup-title">Create your account</h2>

        <form className="login-fields" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="full-name">Full name</label>
            <input
              autoComplete="name"
              id="full-name"
              maxLength={100}
              name="name"
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Your full name"
              required
              type="text"
              value={fullName}
            />
          </div>

          <div className="login-field">
            <label htmlFor="signup-email">Email address</label>
            <input
              autoComplete="email"
              id="signup-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>

          <div className="login-field">
            <label htmlFor="signup-password">Password</label>
            <input
              autoComplete="new-password"
              id="signup-password"
              minLength={8}
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              required
              type="password"
              value={password}
            />
          </div>

          <div className="login-field">
            <label htmlFor="confirm-password">Confirm password</label>
            <input
              autoComplete="new-password"
              id="confirm-password"
              minLength={8}
              name="confirmPassword"
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm your password"
              required
              type="password"
              value={confirmPassword}
            />
          </div>

          <label className="signup-terms" htmlFor="agree-to-terms">
            <input
              checked={agreeToTerms}
              id="agree-to-terms"
              name="agreeToTerms"
              onChange={(event) => setAgreeToTerms(event.target.checked)}
              type="checkbox"
            />
            <span>Agree to terms</span>
          </label>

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
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-card__footnote">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </AuthLayout>
  )
}
