import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  Settings,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard', section: 'dashboard' },
  { label: 'Focus', icon: Clock3, to: '/focus', section: 'focus' },
  { label: 'Subjects', icon: BookOpen, to: '/subjects', section: 'subjects' },
  { label: 'Schedule', icon: CalendarDays, to: '/schedule', section: 'schedule' },
  { label: 'Assignments', icon: ClipboardCheck, to: '/assignments', section: 'assignments' },
  { label: 'Exams', icon: NotebookPen, to: '/examinations', section: 'examinations' },
  { label: 'Grades', icon: GraduationCap, to: '/grades', section: 'grades' },
]

export default function WorkspaceSidebar({ activeSection }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="app-sidebar">
      <Link className="brand app-brand" to="/dashboard" aria-label="VYBE dashboard">
        <span className="brand__mark" aria-hidden="true">V</span>
        <span>VYBE</span>
      </Link>

      <nav className="app-navigation" aria-label="Main navigation">
        {navigation.map(({ label, icon: Icon, to, section }) => {
          const isActive = section === activeSection

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={isActive
                ? 'app-navigation__item app-navigation__item--active'
                : 'app-navigation__item'}
              key={label}
              to={to}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="app-settings">
        <Link
          aria-current={activeSection === 'settings' ? 'page' : undefined}
          className={activeSection === 'settings'
            ? 'app-navigation__item app-navigation__item--active'
            : 'app-navigation__item'}
          to="/settings"
        >
          <Settings size={19} aria-hidden="true" />
          <span>Settings</span>
        </Link>

        <button
          className="app-navigation__item"
          onClick={handleLogout}
          type="button"
        >
          <LogOut size={19} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  )
}
