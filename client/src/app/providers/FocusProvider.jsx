import { useCallback, useMemo, useState } from 'react'
import { FocusContext } from './focusContext.js'

const INITIAL_FOCUS_STATS = {
  completedSessions: 4,
  focusedMinutes: 100,
  recentSessions: [
    { id: 'sample-database', subject: 'Database Management', assignment: '', minutes: 25, completedAt: 'Earlier today' },
    { id: 'sample-networking', subject: 'Computer Networking', assignment: '', minutes: 25, completedAt: 'Earlier today' },
  ],
}

export function FocusProvider({ children }) {
  const [focusStats, setFocusStats] = useState(INITIAL_FOCUS_STATS)

  const recordFocusSession = useCallback(({ subject, assignment, minutes }) => {
    setFocusStats((currentStats) => ({
      completedSessions: currentStats.completedSessions + 1,
      focusedMinutes: currentStats.focusedMinutes + minutes,
      recentSessions: [
        {
          id: `focus-${Date.now()}`,
          subject: subject || 'Independent study',
          assignment: assignment || '',
          minutes,
          completedAt: 'Just now',
        },
        ...currentStats.recentSessions,
      ].slice(0, 6),
    }))
  }, [])

  const value = useMemo(() => ({
    focusStats,
    recordFocusSession,
  }), [focusStats, recordFocusSession])

  return (
    <FocusContext.Provider value={value}>
      {children}
    </FocusContext.Provider>
  )
}
