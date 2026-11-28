import { useEffect, useMemo, useState } from 'react'
import { AlarmClock, BookOpen, Check, Clock3, RotateCcw, Target } from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { useFocus } from '../../app/providers/useFocus.js'
import { useSettings } from '../../app/providers/useSettings.js'
import { INITIAL_ASSIGNMENTS } from '../assignments/assignmentData.js'
import { SUBJECTS } from '../subjects/subjectData.js'

const MODES = [
  { id: 'focus', label: 'Focus' },
  { id: 'short', label: 'Short break' },
  { id: 'long', label: 'Long break' },
]

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function FocusPage() {
  const { focusStats, recordFocusSession } = useFocus()
  const { dailyStudyGoalMinutes, timerDurations } = useSettings()
  const [mode, setMode] = useState('focus')
  const [remainingSeconds, setRemainingSeconds] = useState(timerDurations.focus * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [selectedSubjectId, setSelectedSubjectId] = useState('')
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('')
  const [completionMessage, setCompletionMessage] = useState('')

  const selectedSubject = SUBJECTS.find((subject) => subject.id === selectedSubjectId)
  const selectedAssignment = INITIAL_ASSIGNMENTS.find(
    (assignment) => assignment.id === selectedAssignmentId,
  )
  const availableAssignments = useMemo(
    () => INITIAL_ASSIGNMENTS.filter((assignment) => (
      assignment.subjectId === selectedSubjectId && assignment.status !== 'completed'
    )),
    [selectedSubjectId],
  )
  const modeDurationSeconds = timerDurations[mode] * 60
  const hasStarted = remainingSeconds > 0 && remainingSeconds < modeDurationSeconds
  const dailyGoalProgress = dailyStudyGoalMinutes > 0
    ? Math.min(focusStats.focusedMinutes / dailyStudyGoalMinutes, 1)
    : 0

  useEffect(() => {
    if (!isRunning) return undefined

    const timerId = window.setTimeout(() => {
      if (remainingSeconds <= 1) {
        setRemainingSeconds(0)
        setIsRunning(false)
        if (mode === 'focus') {
          recordFocusSession({
            subject: selectedSubject?.name,
            assignment: selectedAssignment?.title,
            minutes: timerDurations.focus,
          })
          setCompletionMessage('Focus session complete. Nice work!')
        } else {
          setCompletionMessage(`${mode === 'short' ? 'Short' : 'Long'} break complete.`)
        }
        return
      }

      setRemainingSeconds(remainingSeconds - 1)
    }, 1000)

    return () => window.clearTimeout(timerId)
  }, [
    isRunning,
    mode,
    recordFocusSession,
    remainingSeconds,
    selectedAssignment,
    selectedSubject,
    timerDurations.focus,
  ])

  function selectMode(nextMode) {
    setIsRunning(false)
    setMode(nextMode)
    setRemainingSeconds(timerDurations[nextMode] * 60)
    setCompletionMessage('')
  }

  function resetTimer() {
    setIsRunning(false)
    setRemainingSeconds(modeDurationSeconds)
    setCompletionMessage('')
  }

  function toggleTimer() {
    if (remainingSeconds === 0) return
    setCompletionMessage('')
    setIsRunning((running) => !running)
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

          <section className="focus-timer-panel" aria-label="Pomodoro timer">
            <div className="focus-mode-switch" role="group" aria-label="Timer mode">
              {MODES.map(({ id, label }) => (
                <button
                  aria-pressed={mode === id}
                  className={mode === id
                    ? 'focus-mode-switch__button focus-mode-switch__button--active'
                    : 'focus-mode-switch__button'}
                  key={id}
                  onClick={() => selectMode(id)}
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
                onClick={toggleTimer}
                type="button"
              >
                {isRunning ? 'Pause session' : hasStarted ? 'Resume session' : 'Start session'}
              </button>
              <button
                aria-label="Reset timer"
                className="focus-reset-button"
                onClick={resetTimer}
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
                  onChange={handleSubjectChange}
                  value={selectedSubjectId}
                >
                  <option value="">Select subject</option>
                  {SUBJECTS.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.code} · {subject.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="focus-select">
                <span><Check size={16} aria-hidden="true" /> Assignment</span>
                <select
                  aria-label="Select assignment"
                  disabled={!selectedSubjectId}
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
              <strong>{focusStats.focusedMinutes}<small> / {dailyStudyGoalMinutes} min</small></strong>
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

            {focusStats.recentSessions.length > 0 ? (
              <ul className="focus-history-list">
                {focusStats.recentSessions.map((session) => (
                  <li className="focus-history-item" key={session.id}>
                    <span aria-hidden="true" className="focus-history-item__marker" />
                    <div className="focus-history-item__details">
                      <strong>{session.subject}</strong>
                      {session.assignment && <span>{session.assignment}</span>}
                    </div>
                    <span className="focus-history-item__duration">{session.minutes} min</span>
                    <time>{session.completedAt}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="focus-history-empty">Completed focus sessions will show up here.</p>
            )}
          </section>

          <p className="focus-preview-note">Focus stats are kept in this preview session and are not synced to an account.</p>
        </div>
      </main>
    </div>
  )
}

export default FocusPage
