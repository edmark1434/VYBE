import { RouterProvider } from 'react-router-dom'
import { router } from './router.jsx'
import { FocusProvider } from './providers/FocusProvider.jsx'
import { SettingsProvider } from './providers/SettingsProvider.jsx'

export default function App() {
  return (
    <SettingsProvider>
      <FocusProvider>
        <RouterProvider router={router} />
      </FocusProvider>
    </SettingsProvider>
  )
}
