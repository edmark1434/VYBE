import {
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  GraduationCap,
  NotebookPen,
} from 'lucide-react'
import DashboardPreview from '../components/layout/DashboardPreview.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import FeatureCard from '../components/ui/FeatureCard.jsx'
import MemphisDecorations from '../components/ui/MemphisDecorations.jsx'

const features = [
  { title: 'Subjects', icon: BookOpen, tone: 'yellow' },
  { title: 'Schedule', icon: CalendarDays, tone: 'teal' },
  { title: 'Assignments', icon: ClipboardCheck, tone: 'pink' },
  { title: 'Exams', icon: NotebookPen, tone: 'aqua' },
  { title: 'Grades', icon: GraduationCap, tone: 'coral' },
  { title: 'Academic progress', icon: ChartNoAxesCombined, tone: 'yellow' },
]

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="VYBE home">
        <span className="brand__mark" aria-hidden="true">V</span>
        <span>VYBE</span>
      </a>
      <nav className="site-nav" aria-label="Main navigation">
        <a href="#features">Features</a>
        <a href="#about">About</a>
        <a className="site-nav__login" href="/login">Login</a>
        <ButtonLink href="/register" className="site-nav__cta">Get Started</ButtonLink>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <a className="brand" href="/" aria-label="VYBE home">
        <span className="brand__mark" aria-hidden="true">V</span>
        <span>VYBE</span>
      </a>
      <nav className="footer-nav" aria-label="Footer navigation">
        <a href="#about">About</a>
        <a href="#features">Features</a>
        <span className="footer-nav__item">Contact</span>
      </nav>
      <span className="site-footer__note">Made for the way you study.</span>
    </footer>
  )
}

export default function FoundationPage() {
  return (
    <div className="landing-page">
      <MemphisDecorations />
      <Header />

      <main>
        <section className="landing-hero" aria-labelledby="hero-title">
          <div className="landing-hero__copy">
            <h1 id="hero-title">
              Your academic life, <span>in rhythm.</span>
            </h1>
            <p className="landing-hero__description">
              Organize your classes, assignments, exams, and academic progress in one place.
            </p>
            <div className="landing-hero__actions">
              <ButtonLink href="/register">Get Started</ButtonLink>
              <ButtonLink href="#features" variant="secondary">
                Explore Features
              </ButtonLink>
            </div>
          </div>
          <div className="landing-hero__preview">
            <span className="preview-sticker" aria-hidden="true">Your week<br />at a glance</span>
            <DashboardPreview />
          </div>
          <span className="hero-shape hero-shape--circle" aria-hidden="true" />
          <span className="hero-shape hero-shape--triangle" aria-hidden="true" />
        </section>

        <section className="features-section" id="features" aria-labelledby="features-title">
          <div className="section-heading">
            <h2 id="features-title">Everything in one place</h2>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-section__pattern" aria-hidden="true" />
          <div className="about-section__copy">
            <h2 id="about-title">Stay ahead of your deadlines</h2>
            <p>Organize your academic workload.</p>
          </div>
          <div className="deadline-stack" aria-hidden="true">
            <div className="deadline-note deadline-note--back"><span>PLAN</span></div>
            <div className="deadline-note deadline-note--front">
              <span className="deadline-note__label">UP NEXT</span>
              <span className="deadline-note__line" />
              <span className="deadline-note__line deadline-note__line--short" />
              <span className="deadline-note__check"><ClipboardCheck size={20} /></span>
            </div>
          </div>
        </section>

        <section className="closing-cta" id="get-started" aria-labelledby="closing-title">
          <span className="closing-cta__spark" aria-hidden="true">✳</span>
          <h2 id="closing-title">Make your academic life easier</h2>
          <ButtonLink href="/register">Create your account</ButtonLink>
        </section>
      </main>

      <Footer />
    </div>
  )
}
