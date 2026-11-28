import { useMemo, useState } from 'react'
import { SettingsContext } from './settingsContext.js'

const DEFAULT_TIMER_DURATIONS = {
  focus: 25,
  short: 5,
  long: 15,
}
const DEFAULT_DAILY_STUDY_GOAL_MINUTES = 150

export function SettingsProvider({ children }) {
  const [timerDurations, setTimerDurations] = useState(DEFAULT_TIMER_DURATIONS)
  const [dailyStudyGoalMinutes, setDailyStudyGoalMinutes] = useState(DEFAULT_DAILY_STUDY_GOAL_MINUTES)
  const value = useMemo(() => ({
    timerDurations,
    setTimerDurations,
    dailyStudyGoalMinutes,
    setDailyStudyGoalMinutes,
  }), [timerDurations, dailyStudyGoalMinutes])

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}
