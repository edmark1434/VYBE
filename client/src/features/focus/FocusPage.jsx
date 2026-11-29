import { useEffect, useMemo, useRef, useState } from 'react'
import { AlarmClock, BookOpen, Check, Clock3, RotateCcw, Target } from 'lucide-react'
import { useFocus } from '../../app/providers/useFocus.js'
import { useSettings } from '../../app/providers/useSettings.js'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'

const MODES = [
  { id: 'focus', label: 'Focus', sessionType: 'focus' },
  { id: 'short', label: 'Short break', sessionType: 'short_break' },
  { id: 'long', label: 'Long break', sessionType: 'long_break' },
]

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function formatCompletedAt(isoString) {
  if (!isoString) return ''
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(isoString))
}

function FocusPage() {
  const {
    focusStats,
    error: focusError,
    isLoading: isFocusLoading,
    startSession,
    finishSession,
  } = useFocus()
  const { dailyStudyGoalMinutes, timerDurations } = useSettings()
  const [subjects, setSubjects] = useState([])
  const [assignments, setAssignments] = useState([])
  const [mode, setMode] = useState('focus')
  const [remainingSeconds, setRemainingSeconds] = useState(timerDurations.focus * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [selectedSubjectId, setSelectedSubjectId] = useState('')
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('')
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [completionMessage, setCompletionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const activeSessionRef = useRef(null)

  useEffect(() => {
    let active = true
    async function loadLinks() {
      try {
        const [subjectsRes, assignmentsRes] = await Promise.all([
          apiClient.get('/subjects'),
          apiClient.get('/assignments'),
        ])
        if (!active) return
        setSubjects(subjectsRes.data.data.subjects)
        setAssignments(assignmentsRes.data.data.assignments)
      } catch (requestError) {
        if (!active) return
        setActionError(getApiErrorMessage(requestError, 'Could not load subjects and assignments.'))
      }
    }
    void loadLinks()
    return () => {
      active = false
    }
  }, [])

  const availableAssignments = useMemo(
    () => assignments.filter((assignment) => (
      assignment.subjectId === selectedSubjectId && assignment.status !== 'completed'
    )),
    [assignments, selectedSubjectId],
  )

  const modeDurationSeconds = timerDurations[mode] * 60
  const hasStarted = remainingSeconds > 0 && remainingSeconds < modeDurationSeconds
  const effectiveGoal = focusStats.dailyFocusGoalMinutes || dailyStudyGoalMinutes
  const dailyGoalProgress = effectiveGoal > 0
    ? Math.min(focusStats.focusedMinutes / effectiveGoal, 1)
    : 0

  useEffect(() => {
    if (!isRunning) return undefined

    const timerId = window.setTimeout(() => {
      if (remainingSeconds <= 1) {
        setRemainingSeconds(0)
        setIsRunning(false)

        const sessionId = activeSessionRef.current
        activeSessionRef.current = null
        setActiveSessionId(null)

        if (sessionId) {
          void finishSession(sessionId, {
            status: 'completed',
            actualDurationMinutes: timerDurations[mode],
          })
            .then(() => {
              setCompletionMessage(
                mode === 'focus'
                  ? 'Focus session complete and saved. Nice work!'
                  : `${mode === 'short' ? 'Short' : 'Long'} break complete.`,
              )
            })
            .catch((requestError) => {
              setActionError(getApiErrorMessage(requestError, 'Session ended, but could not be saved.'))
            })
        }
        return
      }

      setRemainingSeconds(remainingSeconds - 1)
    }, 1000)

    return () => window.clearTimeout(timerId)
  }, [finishSession, isRunning, mode, remainingSeconds, timerDurations])

  async function interruptCurrentSession() {
    const sessionId = activeSessionRef.current
    if (!sessionId) return

    activeSessionRef.current = null
    setActiveSessionId(null)
    const elapsedMinutes = Math.max(0, Math.round((modeDurationSeconds - remainingSeconds) / 60))

    try {
      await finishSession(sessionId, {
        status: 'interrupted',
        actualDurationMinutes: elapsedMinutes,
      })
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Could not record interrupted session.'))
    }
  }

  async function selectMode(nextMode) {
    setIsRunning(false)
    await interruptCurrentSession()
    setMode(nextMode)
    setRemainingSeconds(timerDurations[nextMode] * 60)
    setCompletionMessage('')
    setActionError('')
  }

  async function resetTimer() {
    setIsRunning(false)
    await interruptCurrentSession()
    setRemainingSeconds(modeDurationSeconds)
    setCompletionMessage('')
    setActionError('')
  }

  async function toggleTimer() {
    if (remainingSeconds === 0) return
    setCompletionMessage('')
    setActionError('')

    if (isRunning) {
      setIsRunning(false)
      return
    }

    if (!activeSessionId) {
      const modeConfig = MODES.find((item) => item.id === mode) ?? MODES[0]
      try {
        const session = await startSession({
          subjectId: selectedSubjectId || null,
          assignmentId: selectedAssignmentId || null,
          sessionType: modeConfig.sessionType,
          durationMinutes: timerDurations[mode],
        })
        activeSessionRef.current = session.id
        setActiveSessionId(session.id)
      } catch (requestError) {
        setActionError(getApiErrorMessage(requestError, 'Could not start study session.'))
        return
      }
    }

    setIsRunning(true)
  }

  function handleSubjectChange(event) {
    setSelectedSubjectId(event.target.value)
    setSelectedAssignmentId('')
  }

  return (
    <div className="focus-page">
      <WorkspaceSidebar activeSection="focus" />

      <main className="focus-main">
        <div className="focus-content">
          <header className="focus-heading">
            <span className="focus-eyebrow">YOUR STUDY SPACE</span>
            <h1>VYBE Focus</h1>
            <p>Make this session count.</p>
          </header>

          {(actionError || focusError) && (
            <p className="api-status api-status--error" role="alert">
              {actionError || focusError}
            </p>
          )}

          <section className="focus-timer-panel" aria-label="Pomodoro timer">
            <div className="focus-mode-switch" role="group" aria-label="Timer mode">
              {MODES.map(({ id, label }) => (
                <button
                  aria-pressed={mode === id}
                  className={mode === id
                    ? 'focus-mode-switch__button focus-mode-switch__button--active'
                    : 'focus-mode-switch__button'}
                  key={id}
                  onClick={() => void selectMode(id)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="focus-clock">
              <span className="focus-clock__label">
                {mode === 'focus' ? 'FOCUS SESSION' : mode === 'short' ? 'SHORT BREAK' : 'LONG BREAK'}
              </span>
              <div
                aria-label={`${Math.floor(remainingSeconds / 60)} minutes ${remainingSeconds % 60} seconds remaining`}
                className="focus-clock__time"
                role="timer"
              >
                {formatTime(remainingSeconds)}
              </div>
              <p>{mode === 'focus' ? 'One thing at a time.' : 'Take a moment to recharge.'}</p>
            </div>

            <div className="focus-timer-actions">
              <button
                className="memphis-button focus-start-button"
                disabled={remainingSeconds === 0}
                onClick={() => void toggleTimer()}
                type="button"
              >
                {isRunning ? 'Pause session' : hasStarted ? 'Resume session' : 'Start session'}
              </button>
              <button
                aria-label="Reset timer"
                className="focus-reset-button"
                onClick={() => void resetTimer()}
                type="button"
              >
                <RotateCcw size={17} aria-hidden="true" />
                Reset
              </button>
            </div>

            {completionMessage && (
              <p className="focus-completion-message" role="status">{completionMessage}</p>
            )}

            <div className="focus-study-links">
              <label className="focus-select">
                <span><BookOpen size={16} aria-hidden="true" /> Studying</span>
                <select
                  aria-label="Select subject"
                  disabled={Boolean(activeSessionId)}
                  onChange={handleSubjectChange}
                  value={selectedSubjectId}
                >
                  <option value="">Independent study</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.subjectCode} · {subject.subjectName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="focus-select">
                <span><Check size={16} aria-hidden="true" /> Assignment</span>
                <select
                  aria-label="Select assignment"
                  disabled={!selectedSubjectId || Boolean(activeSessionId)}
                  onChange={(event) => setSelectedAssignmentId(event.target.value)}
                  value={selectedAssignmentId}
                >
                  <option value="">
                    {selectedSubjectId ? 'No assignment selected' : 'Choose a subject first'}
                  </option>
                  {availableAssignments.map((assignment) => (
                    <option key={assignment.id} value={assignment.id}>
                      {assignment.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="focus-stats" aria-label="Today's focus statistics">
            <article className="focus-stat-card focus-stat-card--pink">
              <span><Check size={17} aria-hidden="true" /> Sessions</span>
              <strong>{focusStats.completedSessions}</strong>
              <small>completed today</small>
            </article>
            <article className="focus-stat-card focus-stat-card--teal">
              <span><Clock3 size={17} aria-hidden="true" /> Focus time</span>
              <strong>{focusStats.focusedMinutes} <small>min</small></strong>
              <small>focused today</small>
            </article>
            <article className="focus-stat-card focus-stat-card--yellow">
              <span><Target size={17} aria-hidden="true" /> Daily goal</span>
              <strong>{focusStats.focusedMinutes}<small> / {effectiveGoal} min</small></strong>
              <div
                aria-label={`Daily goal ${Math.round(dailyGoalProgress * 100)} percent complete`}
                className="focus-goal-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(dailyGoalProgress * 100)}
              >
                <span style={{ width: `${dailyGoalProgress * 100}%` }} />
              </div>
            </article>
          </section>

          <section className="focus-history-panel" aria-labelledby="focus-history-title">
            <div className="focus-section-heading">
              <div>
                <span className="focus-eyebrow">LITTLE WINS ADD UP</span>
                <h2 id="focus-history-title">Recent focus sessions</h2>
              </div>
              <AlarmClock size={23} aria-hidden="true" />
            </div>

            {isFocusLoading ? (
              <p className="focus-history-empty" role="status">Loading focus history...</p>
            ) : focusStats.recentSessions.length > 0 ? (
              <ul className="focus-history-list">
                {focusStats.recentSessions.map((session) => (
                  <li className="focus-history-item" key={session.id}>
                    <span aria-hidden="true" className="focus-history-item__marker" />
                    <div className="focus-history-item__details">
                      <strong>{session.subjectName || 'Independent study'}</strong>
                      {session.assignmentTitle && <span>{session.assignmentTitle}</span>}
                    </div>
                    <span className="focus-history-item__duration">
                      {session.actualDurationMinutes} min · {session.status}
                    </span>
                    <time>{formatCompletedAt(session.endedAt)}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="focus-history-empty">Completed focus sessions will show up here.</p>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export default FocusPage
