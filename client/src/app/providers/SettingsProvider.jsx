import { useCallback, useMemo, useState } from 'react'
import { SettingsContext } from './settingsContext.js'
import { useAuth } from './useAuth.js'

const TIMER_STORAGE_KEY = 'vybe_timer_durations'
const DEFAULT_TIMER_DURATIONS = {
  focus: 25,
  short: 5,
  long: 15,
}
const DEFAULT_DAILY_STUDY_GOAL_MINUTES = 150

function readStoredTimerDurations() {
  try {
    const raw = window.localStorage.getItem(TIMER_STORAGE_KEY)
    if (!raw) return DEFAULT_TIMER_DURATIONS
    const parsed = JSON.parse(raw)
    return {
      focus: Number(parsed.focus) > 0 ? Number(parsed.focus) : DEFAULT_TIMER_DURATIONS.focus,
      short: Number(parsed.short) > 0 ? Number(parsed.short) : DEFAULT_TIMER_DURATIONS.short,
      long: Number(parsed.long) > 0 ? Number(parsed.long) : DEFAULT_TIMER_DURATIONS.long,
    }
  } catch {
    return DEFAULT_TIMER_DURATIONS
  }
}

export function SettingsProvider({ children }) {
  const { user, updateProfile } = useAuth()
  const [timerDurations, setTimerDurationsState] = useState(readStoredTimerDurations)

  const dailyStudyGoalMinutes = user?.dailyFocusGoalMinutes ?? DEFAULT_DAILY_STUDY_GOAL_MINUTES

  const setTimerDurations = useCallback((nextDurations) => {
    setTimerDurationsState(nextDurations)
    try {
      window.localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(nextDurations))
    } catch {
      // Ignore storage quota errors.
    }
  }, [])

  const setDailyStudyGoalMinutes = useCallback(
    async (minutes) => {
      const updatedUser = await updateProfile({ dailyFocusGoalMinutes: Math.round(minutes) })
      return updatedUser.dailyFocusGoalMinutes
    },
    [updateProfile],
  )

  const value = useMemo(
    () => ({
      timerDurations,
      setTimerDurations,
      dailyStudyGoalMinutes,
      setDailyStudyGoalMinutes,
    }),
    [timerDurations, setTimerDurations, dailyStudyGoalMinutes, setDailyStudyGoalMinutes],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
