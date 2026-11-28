import { useEffect, useState } from 'react'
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
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { useSettings } from '../../app/providers/useSettings.js'

const initialTasks = [
  { id: 'assignment', label: 'Finish biology assignment' },
  { id: 'activity', label: 'Review class activity' },
  { id: 'exam-prep', label: 'Prepare for history exam' },
]

const classes = [
  { subject: 'Biology', time: '9:00 AM', room: 'Room 204', tone: 'pink' },
  { subject: 'World History', time: '11:30 AM', room: 'Hall B', tone: 'teal' },
  { subject: 'Statistics', time: '2:00 PM', room: 'Room 108', tone: 'yellow' },
]

const deadlines = [
  { title: 'Cell structure worksheet', subject: 'Biology', date: 'Today · 5:00 PM', tone: 'pink' },
  { title: 'Chapter 4 reading notes', subject: 'World History', date: 'Tomorrow · 9:00 AM', tone: 'teal' },
]

function FocusTimer() {
  const { timerDurations } = useSettings()
  const [mode, setMode] = useState('Focus')
  const [remainingSeconds, setRemainingSeconds] = useState(timerDurations.focus * 60)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!isRunning || remainingSeconds === 0) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      if (remainingSeconds <= 1) {
        setRemainingSeconds(0)
        setIsRunning(false)
        return
      }

      setRemainingSeconds(remainingSeconds - 1)
    }, 1000)

    return () => window.clearTimeout(timeoutId)
  }, [isRunning, remainingSeconds])

  function selectMode(nextMode, durationMinutes) {
    setMode(nextMode)
    setIsRunning(false)
    setRemainingSeconds((timerDurations[nextMode.toLowerCase()] ?? durationMinutes) * 60)
  }

  function resetTimer() {
    setIsRunning(false)
    setRemainingSeconds(timerDurations[mode.toLowerCase()] * 60)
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
      <p className="focus-timer__caption">{mode} session</p>

      <div className="focus-timer__actions">
        <button
          className="memphis-button focus-timer__start"
          onClick={() => setIsRunning(!isRunning)}
          type="button"
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          className="memphis-button memphis-button--secondary focus-timer__reset"
          onClick={resetTimer}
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
            onClick={() => selectMode(label, duration)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

function TaskList() {
  const [completedTasks, setCompletedTasks] = useState([])

  function toggleTask(taskId) {
    setCompletedTasks((currentTasks) => (
      currentTasks.includes(taskId)
        ? currentTasks.filter((id) => id !== taskId)
        : [...currentTasks, taskId]
    ))
  }

  return (
    <section className="task-panel" aria-labelledby="tasks-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">A LITTLE AT A TIME</span>
          <h2 id="tasks-title">My tasks</h2>
        </div>
        <span className="task-panel__count">
          {initialTasks.length - completedTasks.length}
        </span>
      </div>

      <ul className="task-list">
        {initialTasks.map((task) => {
          const isComplete = completedTasks.includes(task.id)

          return (
            <li className="task-list__item" key={task.id}>
              <label className={isComplete ? 'task-list__label is-complete' : 'task-list__label'}>
                <input
                  checked={isComplete}
                  onChange={() => toggleTask(task.id)}
                  type="checkbox"
                />
                <span className="task-list__check" aria-hidden="true">
                  <Check size={14} />
                </span>
                <span>{task.label}</span>
              </label>
            </li>
          )
        })}
      </ul>

      <p className="task-panel__note">Small steps add up.</p>
    </section>
  )
}

function ClassesSection() {
  return (
    <section className="dashboard-list-section" id="today-classes" aria-labelledby="classes-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">ON YOUR SCHEDULE</span>
          <h2 id="classes-title">Today&apos;s classes</h2>
        </div>
        <CalendarDays size={22} aria-hidden="true" />
      </div>
      <ul className="class-list">
        {classes.map((item) => (
          <li className="class-list__item" key={item.subject}>
            <span className={`class-list__marker class-list__marker--${item.tone}`} />
            <div className="class-list__details">
              <strong>{item.subject}</strong>
              <span><Clock3 size={14} aria-hidden="true" />{item.time}</span>
            </div>
            <span className="class-list__room">{item.room}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function DeadlinesSection() {
  return (
    <section className="dashboard-list-section" id="upcoming-deadlines" aria-labelledby="deadlines-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">KEEP YOUR MOMENTUM</span>
          <h2 id="deadlines-title">Upcoming deadlines</h2>
        </div>
        <ClipboardCheck size={22} aria-hidden="true" />
      </div>
      <ul className="deadline-list">
        {deadlines.map((deadline) => (
          <li className={`deadline-list__item deadline-list__item--${deadline.tone}`} key={deadline.title}>
            <div>
              <strong>{deadline.title}</strong>
              <span>{deadline.subject}</span>
            </div>
            <time>{deadline.date}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function DashboardPage() {
  return (
    <div className="dashboard-page">
      <WorkspaceSidebar activeSection="dashboard" />

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <label className="dashboard-search">
            <Search size={19} aria-hidden="true" />
            <span className="visually-hidden">Search your academic work</span>
            <input placeholder="Search" type="search" />
          </label>
          <span className="dashboard-topbar__tag">SAMPLE DASHBOARD</span>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome" aria-labelledby="dashboard-title">
            <div>
              <span className="dashboard-eyebrow">YOUR DAY, IN RHYTHM</span>
              <h1 id="dashboard-title">Good morning, Student!</h1>
              <p>A little progress today goes a long way.</p>
            </div>
            <span className="dashboard-welcome__spark" aria-hidden="true">✳</span>
          </section>

          <section className="dashboard-summary" aria-label="Academic overview">
            <article className="dashboard-stat dashboard-stat--yellow">
              <span className="dashboard-stat__label">Subjects</span>
              <strong>6</strong>
              <span className="dashboard-stat__detail">in your study plan</span>
              <BookOpen className="dashboard-stat__icon" size={25} aria-hidden="true" />
            </article>
            <article className="dashboard-stat dashboard-stat--teal">
              <span className="dashboard-stat__label">Pending</span>
              <strong>4</strong>
              <span className="dashboard-stat__detail">items to stay on top of</span>
              <ChartNoAxesCombined className="dashboard-stat__icon" size={25} aria-hidden="true" />
            </article>
          </section>

          <FocusTimer />
          <ClassesSection />
          <DeadlinesSection />
        </div>
      </main>

      <aside className="dashboard-rail" aria-label="Personal task list">
        <TaskList />
        <div className="dashboard-rail__decoration" aria-hidden="true">
          <span className="shape-triangle" />
          <span className="shape-stripes" />
        </div>
      </aside>
    </div>
  )
}
