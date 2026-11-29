import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './providers/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main className="auth-loading" role="status" aria-live="polite">
        <div className="login-card">
          <h2>Loading your study space...</h2>
          <p className="login-card__intro">Checking your session.</p>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
