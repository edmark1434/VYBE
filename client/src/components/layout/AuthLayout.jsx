import DashboardPreview from './DashboardPreview.jsx'
import MemphisDecorations from '../ui/MemphisDecorations.jsx'

export default function AuthLayout({
  brandMessage,
  brandDescription,
  showPreview = false,
  formLabelledBy,
  children,
}) {
  return (
    <main className="auth-page">
      <section className="auth-brand" aria-label="VYBE introduction">
        <MemphisDecorations />
        <a className="brand auth-brand__logo" href="/" aria-label="VYBE home">
          <span className="brand__mark" aria-hidden="true">V</span>
          <span>VYBE</span>
        </a>
        <div className="auth-brand__content">
          <h1>{brandMessage}</h1>
          {brandDescription && (
            <p className="auth-brand__description">{brandDescription}</p>
          )}
          {showPreview && (
            <div className="auth-brand__preview">
              <DashboardPreview />
            </div>
          )}
        </div>
      </section>

      <section className="auth-panel" aria-labelledby={formLabelledBy}>
        {children}
      </section>
    </main>
  )
}
