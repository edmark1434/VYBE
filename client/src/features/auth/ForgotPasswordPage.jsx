import MemphisDecorations from '../../components/ui/MemphisDecorations.jsx'

export default function ForgotPasswordPage() {
  return (
    <main className="forgot-page">
      <MemphisDecorations />
      <section className="forgot-card" aria-labelledby="forgot-title">
        <a className="brand forgot-card__logo" href="/" aria-label="VYBE home">
          <span className="brand__mark" aria-hidden="true">V</span>
          <span>VYBE</span>
        </a>

        <h1 id="forgot-title">Forgot password?</h1>
        <p className="forgot-card__description">
          Don&apos;t worry, we&apos;ll help you regain access to your account.
        </p>

        <div className="login-fields">
          <div className="login-field">
            <label htmlFor="reset-email">Email address</label>
            <input
              autoComplete="email"
              id="reset-email"
              name="email"
              placeholder="you@example.com"
              type="email"
            />
          </div>

          <button className="memphis-button login-card__submit" type="button">
            Send reset link
          </button>
        </div>

        <a className="forgot-card__back" href="/login">
          <span aria-hidden="true">←</span> Back to login
        </a>
      </section>
    </main>
  )
}
