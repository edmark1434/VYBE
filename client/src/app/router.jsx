import { createBrowserRouter } from 'react-router-dom'
import FoundationPage from './FoundationPage.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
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
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/focus',
    element: (
      <ProtectedRoute>
        <FocusPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/subjects',
    element: (
      <ProtectedRoute>
        <SubjectsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/subjects/:subjectId',
    element: (
      <ProtectedRoute>
        <SubjectDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/schedule',
    element: (
      <ProtectedRoute>
        <SchedulePage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/assignments',
    element: (
      <ProtectedRoute>
        <AssignmentsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/examinations',
    element: (
      <ProtectedRoute>
        <ExaminationsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/grades',
    element: (
      <ProtectedRoute>
        <GradesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/settings',
    element: (
      <ProtectedRoute>
        <SettingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
