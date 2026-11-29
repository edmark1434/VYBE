import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './providers/AuthProvider.jsx'
import { FocusProvider } from './providers/FocusProvider.jsx'
import { SettingsProvider } from './providers/SettingsProvider.jsx'
import { router } from './router.jsx'

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <FocusProvider>
          <RouterProvider router={router} />
        </FocusProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}
