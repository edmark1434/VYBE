import AuthLayout from '../../components/layout/AuthLayout.jsx'

export default function SignupPage() {
  return (
    <AuthLayout
      brandMessage="Make room for better learning."
      brandDescription="Keep everything organized and stay ahead."
      formLabelledBy="signup-title"
    >
      <div className="login-card signup-card">
        <h2 id="signup-title">Create your account</h2>

        <div className="login-fields">
          <div className="login-field">
            <label htmlFor="full-name">Full name</label>
            <input
              autoComplete="name"
              id="full-name"
              name="name"
              placeholder="Your full name"
              type="text"
            />
          </div>

          <div className="login-field">
            <label htmlFor="signup-email">Email address</label>
            <input
              autoComplete="email"
              id="signup-email"
              name="email"
              placeholder="you@example.com"
              type="email"
            />
          </div>

          <div className="login-field">
            <label htmlFor="signup-password">Password</label>
            <input
              autoComplete="new-password"
              id="signup-password"
              name="password"
              placeholder="Create a password"
              type="password"
            />
          </div>

          <div className="login-field">
            <label htmlFor="confirm-password">Confirm password</label>
            <input
              autoComplete="new-password"
              id="confirm-password"
              name="confirmPassword"
              placeholder="Confirm your password"
              type="password"
            />
          </div>

          <label className="signup-terms" htmlFor="agree-to-terms">
            <input id="agree-to-terms" name="agreeToTerms" type="checkbox" />
            <span>Agree to terms</span>
          </label>

          <button className="memphis-button login-card__submit" type="button">
            Create account
          </button>
        </div>

        <p className="auth-card__footnote">
          Already registered? <a href="/login">Login</a>
        </p>
      </div>
    </AuthLayout>
  )
}
