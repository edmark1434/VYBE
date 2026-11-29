import { useState } from 'react'
import { Link } from 'react-router-dom'
import MemphisDecorations from '../../components/ui/MemphisDecorations.jsx'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage(
      'Email password reset is not configured on this server. If you can sign in, you can change your password in Settings → Account.',
    )
  }

  return (
    <main className="forgot-page">
      <MemphisDecorations />
      <section className="forgot-card" aria-labelledby="forgot-title">
        <Link className="brand forgot-card__logo" to="/" aria-label="VYBE home">
          <span className="brand__mark" aria-hidden="true">V</span>
          <span>VYBE</span>
        </Link>

        <h1 id="forgot-title">Forgot password?</h1>
        <p className="forgot-card__description">
          Don&apos;t worry, we&apos;ll help you regain access to your account.
        </p>

        <form className="login-fields" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="reset-email">Email address</label>
            <input
              autoComplete="email"
              id="reset-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>

          {message && (
            <p className="api-status api-status--info" role="status">
              {message}
            </p>
          )}

          <button className="memphis-button login-card__submit" type="submit">
            Send reset link
          </button>
        </form>

        <Link className="forgot-card__back" to="/login">
          <span aria-hidden="true">← </span> Back to login
        </Link>
      </section>
    </main>
  )
}
