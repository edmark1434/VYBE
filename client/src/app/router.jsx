import { createBrowserRouter } from 'react-router-dom'
import FoundationPage from './FoundationPage.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import LoginPage from '../features/auth/LoginPage.jsx'
import SignupPage from '../features/auth/SignupPage.jsx'
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage.jsx'
import DashboardPage from '../features/dashboard/DashboardPage.jsx'
import SubjectsPage from '../features/subjects/SubjectsPage.jsx'
import SubjectDetailPage from '../features/subjects/SubjectDetailPage.jsx'
import SchedulePage from '../features/schedule/SchedulePage.jsx'
import AssignmentsPage from '../features/assignments/AssignmentsPage.jsx'
import ExaminationsPage from '../features/examinations/ExaminationsPage.jsx'
import GradesPage from '../features/grades/GradesPage.jsx'
import SettingsPage from '../features/settings/SettingsPage.jsx'
import FocusPage from '../features/focus/FocusPage.jsx'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <FoundationPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <SignupPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
  {
    path: '/focus',
    element: <FocusPage />,
  },
  {
    path: '/subjects',
    element: <SubjectsPage />,
  },
  {
    path: '/subjects/:subjectId',
    element: <SubjectDetailPage />,
  },
  {
    path: '/schedule',
    element: <SchedulePage />,
  },
  {
    path: '/assignments',
    element: <AssignmentsPage />,
  },
  {
    path: '/examinations',
    element: <ExaminationsPage />,
  },
  {
    path: '/grades',
    element: <GradesPage />,
  },
  {
    path: '/settings',
    element: <SettingsPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
