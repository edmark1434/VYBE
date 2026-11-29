import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Pencil,
  Plus,
} from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import ClassModal from './ClassModal.jsx'
import {
  SCHEDULE_DAYS,
  WEEKDAY_SCHEDULE_DAYS,
  formatTime12Hour,
} from './scheduleData.js'

const GRID_START_HOUR = 7
const GRID_END_HOUR = 19
const HOUR_HEIGHT_REM = 3.5
const HOURS = Array.from(
  { length: GRID_END_HOUR - GRID_START_HOUR },
  (_, index) => GRID_START_HOUR + index,
)

function toIsoDayOfWeek(date) {
  const day = date.getDay()
  return day === 0 ? 7 : day
}

function getMonday(date) {
  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return monday
}

function addDays(date, count) {
  const result = new Date(date)
  result.setDate(result.getDate() + count)
  return result
}

function sameDay(first, second) {
  return first.getFullYear() === second.getFullYear()
    && first.getMonth() === second.getMonth()
    && first.getDate() === second.getDate()
}

function getMonthDates(date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  const firstMonday = getMonday(firstDay)
  return Array.from({ length: 36 }, (_, index) => (
    addDays(firstMonday, Math.floor(index / 6) * 7 + (index % 6))
  ))
}

function shiftMonth(date, amount) {
  const nextMonth = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  const lastDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate()
  nextMonth.setDate(Math.min(date.getDate(), lastDay))
  return nextMonth
}

function getDayClasses(classes, date) {
  const isoDay = toIsoDayOfWeek(date)
  return classes
    .filter((item) => item.dayOfWeek === isoDay)
    .sort((first, second) => first.startTime.localeCompare(second.startTime))
}

function formatHour(hour) {
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric' })
    .format(new Date(2000, 0, 1, hour))
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

function getRangeLabel(view, date) {
  if (view === 'month') {
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date)
  }

  if (view === 'day') return formatLongDate(date)

  const weekStart = getMonday(date)
  const weekEnd = addDays(weekStart, 5)
  const start = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(weekStart)
  const end = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(weekEnd)
  return `${start} – ${end}`
}

function minutesFromMidnight(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function ScheduleBoard({ classes, dates, selectedDate, onSelectDate, onEditClass }) {
  const isDaily = dates.length === 1
  const dayClasses = dates.map((date) => getDayClasses(classes, date))

  return (
    <section
      aria-label={isDaily ? 'Daily timetable' : 'Weekly timetable'}
      className={`schedule-board${isDaily ? ' schedule-board--daily' : ''}`}
    >
      <div
        aria-label="Timetable. Scroll horizontally to see every day."
        className="schedule-board__scroll"
        tabIndex="0"
      >
        <div
          className="schedule-board__layout"
          style={{ '--schedule-day-count': dates.length }}
        >
          <div className="schedule-time-axis" aria-hidden="true">
            <div className="schedule-time-axis__spacer" />
            <div className="schedule-time-axis__hours">
              {HOURS.map((hour, index) => (
                <span
                  className="schedule-time-axis__label"
                  key={hour}
                  style={{ top: `${index * HOUR_HEIGHT_REM}rem` }}
                >
                  {formatHour(hour)}
                </span>
              ))}
            </div>
          </div>

          <div className="schedule-board__main">
            <div className="schedule-day-headings">
              {dates.map((date) => {
                const day = SCHEDULE_DAYS.find(({ value }) => value === toIsoDayOfWeek(date))

                return (
                  <button
                    aria-label={`Show classes for ${formatLongDate(date)}`}
                    aria-pressed={sameDay(date, selectedDate)}
                    className={sameDay(date, selectedDate)
                      ? 'schedule-day-heading schedule-day-heading--selected'
                      : 'schedule-day-heading'}
                    key={date.toDateString()}
                    onClick={() => onSelectDate(date)}
                    type="button"
                  >
                    <span>{day?.short ?? 'SUN'}</span>
                    <strong>{date.getDate()}</strong>
                  </button>
                )
              })}
            </div>

            <div className="schedule-day-columns">
              {dates.map((date, index) => (
                <div className="schedule-day-column" key={date.toDateString()}>
                  <div className="schedule-hour-lines" aria-hidden="true">
                    {HOURS.map((hour) => <span key={hour} />)}
                  </div>
                  {dayClasses[index].map((item) => {
                    const start = minutesFromMidnight(item.startTime)
                    const duration = minutesFromMidnight(item.endTime) - start
                    const top = ((start - GRID_START_HOUR * 60) / 60) * HOUR_HEIGHT_REM
                    const height = Math.max((duration / 60) * HOUR_HEIGHT_REM, 2)

                    return (
                      <button
                        aria-label={`Edit ${item.subjectName}, ${formatTime12Hour(item.startTime)} to ${formatTime12Hour(item.endTime)}, ${item.room || 'location not set'}`}
                        className={`schedule-event schedule-event--${item.subjectColor || 'yellow'}`}
                        key={item.id}
                        onClick={() => onEditClass(item)}
                        style={{
                          height: `${height}rem`,
                          top: `${Math.max(top, 0)}rem`,
                        }}
                        type="button"
                      >
                        <strong>{item.subjectCode}</strong>
                        <span>{item.subjectName}</span>
                        <small>{formatTime12Hour(item.startTime)}</small>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="schedule-board__hint">
        Select a day to see its classes. Select a class to edit or remove it.
      </p>
    </section>
  )
}

function MonthBoard({ classes, selectedDate, onSelectDate }) {
  const dates = getMonthDates(selectedDate)

  return (
    <section className="schedule-month" aria-label="Monthly timetable">
      <div className="schedule-month__weekdays">
        {WEEKDAY_SCHEDULE_DAYS.map((day) => <span key={day.value}>{day.short}</span>)}
      </div>
      <div className="schedule-month__grid">
        {dates.map((date) => {
          const dateClasses = getDayClasses(classes, date)
          const inMonth = date.getMonth() === selectedDate.getMonth()
          const className = [
            'schedule-month__day',
            inMonth ? '' : 'schedule-month__day--outside',
            sameDay(date, selectedDate) ? 'schedule-month__day--selected' : '',
          ].filter(Boolean).join(' ')

          return (
            <button
              aria-label={`${formatLongDate(date)}, ${dateClasses.length} ${dateClasses.length === 1 ? 'class' : 'classes'}`}
              aria-pressed={sameDay(date, selectedDate)}
              aria-current={sameDay(date, new Date()) ? 'date' : undefined}
              className={className}
              key={date.toDateString()}
              onClick={() => onSelectDate(date)}
              type="button"
            >
              <span className="schedule-month__date">{date.getDate()}</span>
              <span className="schedule-month__events">
                {dateClasses.slice(0, 2).map((item) => (
                  <span
                    className={`schedule-month__event schedule-month__event--${item.subjectColor || 'yellow'}`}
                    key={item.id}
                  >
                    {item.subjectCode}
                  </span>
                ))}
                {dateClasses.length > 2 && (
                  <span className="schedule-month__more">+{dateClasses.length - 2} more</span>
                )}
              </span>
            </button>
          )
        })}
      </div>
      <p className="schedule-board__hint">Select a date to view that day&apos;s classes.</p>
    </section>
  )
}

function DayClasses({ classes, date, onEditClass }) {
  const items = getDayClasses(classes, date)
  const isToday = sameDay(date, new Date())

  return (
    <section className="schedule-day-list" aria-labelledby="schedule-day-list-title">
      <div className="schedule-section-heading">
        <div>
          <span className="schedule-eyebrow">{isToday ? 'ON YOUR SCHEDULE TODAY' : 'YOUR WEEK AT A GLANCE'}</span>
          <h2 id="schedule-day-list-title">
            {isToday ? <>Today&apos;s classes</> : `Classes · ${formatLongDate(date)}`}
          </h2>
        </div>
        <CalendarDays size={23} aria-hidden="true" />
      </div>

      {items.length > 0 ? (
        <ul className="schedule-class-list">
          {items.map((item) => (
            <li key={item.id}>
              <button
                aria-label={`Edit ${item.subjectName}, ${formatTime12Hour(item.startTime)}`}
                className="schedule-class-row"
                onClick={() => onEditClass(item)}
                type="button"
              >
                <span className={`schedule-class-row__marker schedule-class-row__marker--${item.subjectColor || 'yellow'}`} />
                <span className="schedule-class-row__time">
                  <Clock3 size={16} aria-hidden="true" />
                  {formatTime12Hour(item.startTime)} – {formatTime12Hour(item.endTime)}
                </span>
                <span className="schedule-class-row__subject">
                  <strong>{item.subjectName}</strong>
                  <span>{item.subjectCode}</span>
                </span>
                <span className="schedule-class-row__room">
                  <MapPin size={15} aria-hidden="true" />
                  {item.room || 'Location not set'}
                </span>
                <Pencil className="schedule-class-row__edit" size={17} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="schedule-empty">
          <p>No classes are scheduled for this day yet.</p>
        </div>
      )}
    </section>
  )
}

export default function SchedulePage() {
  const [subjects, setSubjects] = useState([])
  const [classes, setClasses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState('week')
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [editingClass, setEditingClass] = useState(null)
  const [isAddingClass, setIsAddingClass] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([apiClient.get('/subjects'), apiClient.get('/schedules')])
      .then(([subjectsRes, schedulesRes]) => {
        if (!active) return
        setSubjects(subjectsRes.data.data.subjects)
        setClasses(schedulesRes.data.data.schedules)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load your schedule.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const weekDates = useMemo(() => {
    const monday = getMonday(selectedDate)
    return WEEKDAY_SCHEDULE_DAYS.map((day) => addDays(monday, day.value - 1))
  }, [selectedDate])

  const defaultDay = toIsoDayOfWeek(selectedDate)

  function changeRange(direction) {
    if (view === 'day') {
      setSelectedDate((currentDate) => addDays(currentDate, direction))
      return
    }
    if (view === 'month') {
      setSelectedDate((currentDate) => shiftMonth(currentDate, direction))
      return
    }
    setSelectedDate((currentDate) => addDays(currentDate, direction * 7))
  }

  function handleSavedClass(savedClass) {
    setClasses((currentClasses) => {
      const exists = currentClasses.some(({ id }) => id === savedClass.id)
      return exists
        ? currentClasses.map((item) => (item.id === savedClass.id ? savedClass : item))
        : [...currentClasses, savedClass]
    })
  }

  function handleDeletedClass(scheduleId) {
    setClasses((currentClasses) => currentClasses.filter(({ id }) => id !== scheduleId))
  }

  function selectDay(date) {
    setSelectedDate(date)
    setView('day')
  }

  const displayedDates = view === 'day' ? [selectedDate] : weekDates

  return (
    <div className="schedule-page">
      <WorkspaceSidebar activeSection="schedule" />

      <main className="schedule-main">
        <div className="schedule-content">
          <header className="schedule-heading">
            <div>
              <span className="schedule-eyebrow">MAKE TIME FOR WHAT MATTERS</span>
              <h1>My schedule</h1>
              <p>Your weekly academic timetable.</p>
            </div>
            <button
              className="memphis-button schedule-add-button"
              disabled={subjects.length === 0}
              onClick={() => setIsAddingClass(true)}
              title={subjects.length === 0 ? 'Add a subject first' : undefined}
              type="button"
            >
              <Plus size={19} aria-hidden="true" />
              Add class
            </button>
          </header>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          {!isLoading && subjects.length === 0 && (
            <p className="api-status api-status--info">
              Add a subject on the Subjects page first so you can schedule its class meetings.
            </p>
          )}

          <section className="schedule-toolbar" aria-label="Schedule controls">
            <div className="schedule-view-switch" aria-label="Schedule view" role="group">
              {[
                { value: 'day', label: 'Today' },
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
              ].map(({ value, label }) => (
                <button
                  aria-pressed={view === value}
                  className={view === value
                    ? 'schedule-view-switch__button schedule-view-switch__button--active'
                    : 'schedule-view-switch__button'}
                  key={value}
                  onClick={() => {
                    setView(value)
                    if (value === 'day') setSelectedDate(new Date())
                  }}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="schedule-range">
              <button
                aria-label={`Previous ${view}`}
                className="schedule-range__arrow"
                onClick={() => changeRange(-1)}
                type="button"
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <strong>{getRangeLabel(view, selectedDate)}</strong>
              <button
                aria-label={`Next ${view}`}
                className="schedule-range__arrow"
                onClick={() => changeRange(1)}
                type="button"
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
              <button
                className="schedule-range__today"
                onClick={() => {
                  setSelectedDate(new Date())
                  setView('day')
                }}
                type="button"
              >
                Go to today
              </button>
            </div>
          </section>

          {isLoading ? (
            <p className="schedule-empty" role="status">Loading your schedule...</p>
          ) : view === 'month' ? (
            <MonthBoard
              classes={classes}
              onSelectDate={selectDay}
              selectedDate={selectedDate}
            />
          ) : (
            <ScheduleBoard
              classes={classes}
              dates={displayedDates}
              onEditClass={setEditingClass}
              onSelectDate={selectDay}
              selectedDate={selectedDate}
            />
          )}

          {!isLoading && (
            <DayClasses
              classes={classes}
              date={selectedDate}
              onEditClass={setEditingClass}
            />
          )}
        </div>
      </main>

      {(isAddingClass || editingClass) && (
        <ClassModal
          classItem={editingClass}
          defaultDay={defaultDay}
          onClose={() => {
            setEditingClass(null)
            setIsAddingClass(false)
          }}
          onDeleted={handleDeletedClass}
          onSaved={handleSavedClass}
          subjects={subjects}
        />
      )}
    </div>
  )
}
