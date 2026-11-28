import AuthLayout from '../../components/layout/AuthLayout.jsx'

export default function LoginPage() {
  return (
    <AuthLayout
      brandMessage="Your academic life, in rhythm."
      formLabelledBy="login-title"
      showPreview
    >
      <div className="login-card">
        <h2 id="login-title">Welcome back</h2>
        <p className="login-card__intro">Continue your journey.</p>

        <div className="login-fields">
          <div className="login-field">
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              type="email"
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              autoComplete="current-password"
              id="password"
              name="password"
              placeholder="Enter your password"
              type="password"
            />
          </div>

          <div className="login-card__forgot">
            <a href="/forgot-password">Forgot password?</a>
          </div>

          <button className="memphis-button login-card__submit" type="button">
            Login
          </button>
        </div>

        <p className="auth-card__footnote">
          Don&apos;t have an account? <a href="/register">Create account</a>
        </p>
      </div>
    </AuthLayout>
  )
}
