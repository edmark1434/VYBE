import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import { FocusContext } from './focusContext.js'
import { useAuth } from './useAuth.js'

const EMPTY_FOCUS_STATS = {
  completedSessions: 0,
  focusedMinutes: 0,
  dailyFocusGoalMinutes: 150,
  activeSession: null,
  recentSessions: [],
}

function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export function FocusProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [focusStats, setFocusStats] = useState(EMPTY_FOCUS_STATS)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshFocusSummary = useCallback(async () => {
    if (!isAuthenticated) {
      setFocusStats(EMPTY_FOCUS_STATS)
      return EMPTY_FOCUS_STATS
    }

    setIsLoading(true)
    setError('')
    try {
      const response = await apiClient.get('/focus/summary', {
        params: { timeZone: getBrowserTimeZone(), limit: 10 },
      })
      setFocusStats(response.data.data)
      return response.data.data
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load focus statistics.'))
      return null
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    let active = true

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return
        setFocusStats(EMPTY_FOCUS_STATS)
        setError('')
        setIsLoading(false)
      })
      return () => {
        active = false
      }
    }

    apiClient
      .get('/focus/summary', {
        params: { timeZone: getBrowserTimeZone(), limit: 10 },
      })
      .then((response) => {
        if (!active) return
        setFocusStats(response.data.data)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load focus statistics.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isAuthenticated])

  const startSession = useCallback(async ({ subjectId, assignmentId, sessionType, durationMinutes }) => {
    const response = await apiClient.post('/focus/sessions', {
      subjectId: subjectId || null,
      assignmentId: assignmentId || null,
      sessionType,
      durationMinutes,
    })
    const session = response.data.data.session
    setFocusStats((current) => ({ ...current, activeSession: session }))
    return session
  }, [])

  const finishSession = useCallback(
    async (sessionId, { status, actualDurationMinutes }) => {
      const response = await apiClient.patch(`/focus/sessions/${sessionId}`, {
        status,
        actualDurationMinutes,
      })
      await refreshFocusSummary()
      return response.data.data.session
    },
    [refreshFocusSummary],
  )

  const value = useMemo(
    () => ({
      focusStats,
      isLoading,
      error,
      refreshFocusSummary,
      startSession,
      finishSession,
    }),
    [focusStats, isLoading, error, refreshFocusSummary, startSession, finishSession],
  )

  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>
}
