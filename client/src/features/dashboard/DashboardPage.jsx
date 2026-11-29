import { useEffect, useMemo, useState } from 'react'
import {
  AlarmClock,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ClipboardCheck,
  Clock3,
  Search,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import { useFocus } from '../../app/providers/useFocus.js'
import { useSettings } from '../../app/providers/useSettings.js'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import { formatTime12Hour } from '../schedule/scheduleData.js'

function getIsoDayOfWeek(date = new Date()) {
  const day = date.getDay()
  return day === 0 ? 7 : day
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function formatDeadline(isoString) {
  if (!isoString) return 'No due date'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(isoString))
}

function FocusTimer() {
  const { timerDurations } = useSettings()
  const { startSession, finishSession } = useFocus()
  const [mode, setMode] = useState('Focus')
  const [remainingSeconds, setRemainingSeconds] = useState(timerDurations.focus * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    if (!isRunning || remainingSeconds === 0) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      if (remainingSeconds <= 1) {
        setRemainingSeconds(0)
        setIsRunning(false)
        if (activeSessionId) {
          const duration = timerDurations[mode.toLowerCase()] ?? 25
          const sessionId = activeSessionId
          setActiveSessionId(null)
          void finishSession(sessionId, {
            status: 'completed',
            actualDurationMinutes: duration,
          })
            .then(() => setStatusMessage(`${mode} session saved.`))
            .catch(() => setStatusMessage('Session finished, but could not be saved.'))
        }
        return
      }

      setRemainingSeconds(remainingSeconds - 1)
    }, 1000)

    return () => window.clearTimeout(timeoutId)
  }, [activeSessionId, finishSession, isRunning, mode, remainingSeconds, timerDurations])

  async function selectMode(nextMode, durationMinutes) {
    setIsRunning(false)
    setStatusMessage('')
    if (activeSessionId) {
      const sessionId = activeSessionId
      setActiveSessionId(null)
      const total = (timerDurations[mode.toLowerCase()] ?? 25) * 60
      const elapsed = Math.max(0, Math.round((total - remainingSeconds) / 60))
      await finishSession(sessionId, { status: 'interrupted', actualDurationMinutes: elapsed }).catch(() => {})
    }
    setMode(nextMode)
    setRemainingSeconds((timerDurations[nextMode.toLowerCase()] ?? durationMinutes) * 60)
  }

  async function resetTimer() {
    setIsRunning(false)
    setStatusMessage('')
    if (activeSessionId) {
      const sessionId = activeSessionId
      setActiveSessionId(null)
      const total = (timerDurations[mode.toLowerCase()] ?? 25) * 60
      const elapsed = Math.max(0, Math.round((total - remainingSeconds) / 60))
      await finishSession(sessionId, { status: 'interrupted', actualDurationMinutes: elapsed }).catch(() => {})
    }
    setRemainingSeconds(timerDurations[mode.toLowerCase()] * 60)
  }

  async function toggleTimer() {
    setStatusMessage('')
    if (isRunning) {
      setIsRunning(false)
      return
    }
    if (!activeSessionId) {
      const sessionType =
        mode === 'Focus' ? 'focus' : mode === 'Short' ? 'short_break' : 'long_break'
      try {
        const session = await startSession({
          sessionType,
          durationMinutes: timerDurations[mode.toLowerCase()],
        })
        setActiveSessionId(session.id)
      } catch {
        setStatusMessage('Could not start session.')
        return
      }
    }
    setIsRunning(true)
  }

  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60

  return (
    <section className="focus-card" aria-labelledby="focus-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">MAKE THIS MOMENT COUNT</span>
          <h2 id="focus-title">Focus timer</h2>
        </div>
        <AlarmClock size={23} aria-hidden="true" />
      </div>

      <div
        aria-label={`${minutes} minutes ${seconds} seconds remaining`}
        className="focus-timer__time"
        role="timer"
      >
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      <p className="focus-timer__caption">{statusMessage || `${mode} session`}</p>

      <div className="focus-timer__actions">
        <button
          className="memphis-button focus-timer__start"
          onClick={() => void toggleTimer()}
          type="button"
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          className="memphis-button memphis-button--secondary focus-timer__reset"
          onClick={() => void resetTimer()}
          type="button"
        >
          Reset
        </button>
      </div>

      <div className="focus-timer__modes" role="group" aria-label="Timer duration">
        {[
          { label: 'Focus', duration: 25 },
          { label: 'Short', duration: 5 },
          { label: 'Long', duration: 15 },
        ].map(({ label, duration }) => (
          <button
            aria-pressed={mode === label}
            className="focus-timer__mode"
            key={label}
            onClick={() => void selectMode(label, duration)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

function TaskList({ assignments, onToggleAssignment, busyId }) {
  const activeCount = assignments.filter((item) => item.status !== 'completed').length

  return (
    <section className="task-panel" aria-labelledby="tasks-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">A LITTLE AT A TIME</span>
          <h2 id="tasks-title">My tasks</h2>
        </div>
        <span className="task-panel__count">{activeCount}</span>
      </div>

      {assignments.length > 0 ? (
        <ul className="task-list">
          {assignments.slice(0, 6).map((task) => {
            const isComplete = task.status === 'completed'

            return (
              <li className="task-list__item" key={task.id}>
                <label className={isComplete ? 'task-list__label is-complete' : 'task-list__label'}>
                  <input
                    checked={isComplete}
                    disabled={busyId === task.id}
                    onChange={() => onToggleAssignment(task)}
                    type="checkbox"
                  />
                  <span className="task-list__check" aria-hidden="true">
                    <Check size={14} />
                  </span>
                  <span>{task.title}</span>
                </label>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="task-panel__note">
          No assignments yet. <Link to="/assignments">Add one</Link> to see it here.
        </p>
      )}

      <p className="task-panel__note">Small steps add up.</p>
    </section>
  )
}

function ClassesSection({ todayClasses }) {
  return (
    <section className="dashboard-list-section" id="today-classes" aria-labelledby="classes-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">ON YOUR SCHEDULE</span>
          <h2 id="classes-title">Today&apos;s classes</h2>
        </div>
        <CalendarDays size={22} aria-hidden="true" />
      </div>
      {todayClasses.length > 0 ? (
        <ul className="class-list">
          {todayClasses.map((item) => (
            <li className="class-list__item" key={item.id}>
              <span className={`class-list__marker class-list__marker--${item.subjectColor || 'yellow'}`} />
              <div className="class-list__details">
                <strong>{item.subjectName}</strong>
                <span>
                  <Clock3 size={14} aria-hidden="true" />
                  {formatTime12Hour(item.startTime)} – {formatTime12Hour(item.endTime)}
                </span>
              </div>
              <span className="class-list__room">{item.room || 'Room TBD'}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="task-panel__note">No classes scheduled for today.</p>
      )}
    </section>
  )
}

function DeadlinesSection({ upcomingDeadlines }) {
  return (
    <section className="dashboard-list-section" id="upcoming-deadlines" aria-labelledby="deadlines-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">KEEP YOUR MOMENTUM</span>
          <h2 id="deadlines-title">Upcoming deadlines</h2>
        </div>
        <ClipboardCheck size={22} aria-hidden="true" />
      </div>
      {upcomingDeadlines.length > 0 ? (
        <ul className="deadline-list">
          {upcomingDeadlines.map((deadline) => (
            <li
              className={`deadline-list__item deadline-list__item--${deadline.color || 'yellow'}`}
              key={deadline.id}
            >
              <div>
                <strong>{deadline.title}</strong>
                <span>{deadline.subtitle}</span>
              </div>
              <time>{formatDeadline(deadline.date)}</time>
            </li>
          ))}
        </ul>
      ) : (
        <p className="task-panel__note">No upcoming deadlines or exams right now.</p>
      )}
    </section>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [subjects, setSubjects] = useState([])
  const [schedules, setSchedules] = useState([])
  const [assignments, setAssignments] = useState([])
  const [examinations, setExaminations] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let active = true

    Promise.all([
      apiClient.get('/subjects'),
      apiClient.get('/schedules'),
      apiClient.get('/assignments'),
      apiClient.get('/examinations', { params: { timeframe: 'upcoming' } }),
    ])
      .then(([subjectsRes, schedulesRes, assignmentsRes, examsRes]) => {
        if (!active) return
        setSubjects(subjectsRes.data.data.subjects)
        setSchedules(schedulesRes.data.data.schedules)
        setAssignments(assignmentsRes.data.data.assignments)
        setExaminations(examsRes.data.data.examinations)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load dashboard data.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleToggleAssignment(assignment) {
    const nextStatus = assignment.status === 'completed' ? 'pending' : 'completed'
    setBusyId(assignment.id)
    setError('')
    try {
      const response = await apiClient.patch(`/assignments/${assignment.id}`, {
        status: nextStatus,
      })
      const updated = response.data.data.assignment
      setAssignments((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update task status.'))
    } finally {
      setBusyId(null)
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const todayClasses = useMemo(() => {
    const today = getIsoDayOfWeek()
    return schedules
      .filter((item) => item.dayOfWeek === today)
      .filter((item) => (
        !normalizedQuery
        || `${item.subjectCode} ${item.subjectName} ${item.room || ''}`
          .toLowerCase()
          .includes(normalizedQuery)
      ))
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [schedules, normalizedQuery])

  const pendingAssignments = useMemo(
    () => assignments.filter((item) => item.status !== 'completed'),
    [assignments],
  )

  const upcomingDeadlines = useMemo(() => {
    const assignmentItems = pendingAssignments.map((item) => ({
      id: `assignment-${item.id}`,
      title: item.title,
      subtitle: item.subjectName || item.subjectCode,
      date: item.dueDate,
      color: item.subjectColor,
    }))
    const examItems = examinations.map((item) => ({
      id: `exam-${item.id}`,
      title: `${item.title} (${item.examType})`,
      subtitle: item.subjectName || item.subjectCode,
      date: item.examDate,
      color: item.subjectColor,
    }))

    return [...assignmentItems, ...examItems]
      .filter((item) => (
        !normalizedQuery
        || `${item.title} ${item.subtitle}`.toLowerCase().includes(normalizedQuery)
      ))
      .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'))
      .slice(0, 6)
  }, [pendingAssignments, examinations, normalizedQuery])

  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'Student'

  return (
    <div className="dashboard-page">
      <WorkspaceSidebar activeSection="dashboard" />

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <label className="dashboard-search">
            <Search size={19} aria-hidden="true" />
            <span className="visually-hidden">Search your academic work</span>
            <input
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search classes & deadlines"
              type="search"
              value={searchQuery}
            />
          </label>
        </header>

        <div className="dashboard-content">
          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          <section className="dashboard-welcome" aria-labelledby="dashboard-title">
            <div>
              <span className="dashboard-eyebrow">YOUR DAY, IN RHYTHM</span>
              <h1 id="dashboard-title">{getGreeting()}, {firstName}!</h1>
              <p>A little progress today goes a long way.</p>
            </div>
            <span className="dashboard-welcome__spark" aria-hidden="true">✳</span>
          </section>

          <section className="dashboard-summary" aria-label="Academic overview">
            <article className="dashboard-stat dashboard-stat--yellow">
              <span className="dashboard-stat__label">Subjects</span>
              <strong>{isLoading ? '—' : subjects.length}</strong>
              <span className="dashboard-stat__detail">in your study plan</span>
              <BookOpen className="dashboard-stat__icon" size={25} aria-hidden="true" />
            </article>
            <article className="dashboard-stat dashboard-stat--teal">
              <span className="dashboard-stat__label">Pending</span>
              <strong>{isLoading ? '—' : pendingAssignments.length}</strong>
              <span className="dashboard-stat__detail">items to stay on top of</span>
              <ChartNoAxesCombined className="dashboard-stat__icon" size={25} aria-hidden="true" />
            </article>
          </section>

          <FocusTimer />
          <ClassesSection todayClasses={todayClasses} />
          <DeadlinesSection upcomingDeadlines={upcomingDeadlines} />
        </div>
      </main>

      <aside className="dashboard-rail" aria-label="Personal task list">
        <TaskList
          assignments={assignments}
          busyId={busyId}
          onToggleAssignment={handleToggleAssignment}
        />
        <div className="dashboard-rail__decoration" aria-hidden="true">
          <span className="shape-triangle" />
          <span className="shape-stripes" />
        </div>
      </aside>
    </div>
  )
}
