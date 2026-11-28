import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { SUBJECTS } from '../subjects/subjectData.js'
import { SCHEDULE_DAYS } from './scheduleData.js'

export default function ClassModal({ classItem, defaultDay, onClose, onSave }) {
  const dialogRef = useRef(null)
  const [subjectId, setSubjectId] = useState(classItem?.subjectId ?? SUBJECTS[0]?.id ?? '')
  const [dayOfWeek, setDayOfWeek] = useState(String(classItem?.dayOfWeek ?? defaultDay))
  const [startTime, setStartTime] = useState(classItem?.startTime ?? '08:00')
  const [endTime, setEndTime] = useState(classItem?.endTime ?? '09:30')
  const [room, setRoom] = useState(classItem?.room ?? '')
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return undefined

    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  function handleSubmit(event) {
    event.preventDefault()

    if (endTime <= startTime) {
      setError('End time must be later than start time.')
      return
    }

    if (startTime < '07:00' || endTime > '19:00') {
      setError('Choose a time between 7:00 AM and 7:00 PM.')
      return
    }

    onSave({
      id: classItem?.id ?? `class-${Date.now()}`,
      subjectId,
      dayOfWeek: Number(dayOfWeek),
      startTime,
      endTime,
      room: room.trim(),
    })
  }

  return (
    <dialog
      aria-labelledby="class-modal-title"
      className="schedule-modal"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      ref={dialogRef}
    >
      <header className="schedule-modal__header">
        <div>
          <span className="schedule-eyebrow">YOUR WEEK, IN RHYTHM</span>
          <h2 id="class-modal-title">{classItem ? 'Edit class' : 'Add class'}</h2>
          <p>Class meetings repeat every week.</p>
        </div>
        <button
          aria-label="Close class form"
          className="schedule-modal__close"
          onClick={onClose}
          type="button"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <form className="schedule-modal__form" onSubmit={handleSubmit}>
        <div className="schedule-modal__fields">
          <label className="schedule-form-field">
            <span>Subject</span>
            <select
              onChange={(event) => setSubjectId(event.target.value)}
              required
              value={subjectId}
            >
              {SUBJECTS.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.code} — {subject.name}
                </option>
              ))}
            </select>
          </label>

          <label className="schedule-form-field">
            <span>Day</span>
            <select
              onChange={(event) => setDayOfWeek(event.target.value)}
              required
              value={dayOfWeek}
            >
              {SCHEDULE_DAYS.map((day) => (
                <option key={day.value} value={day.value}>{day.label}</option>
              ))}
            </select>
          </label>

          <div className="schedule-modal__time-fields">
            <label className="schedule-form-field">
              <span>Start time</span>
              <input
                max="19:00"
                min="07:00"
                onChange={(event) => setStartTime(event.target.value)}
                required
                step="900"
                type="time"
                value={startTime}
              />
            </label>
            <label className="schedule-form-field">
              <span>End time</span>
              <input
                max="19:00"
                min="07:00"
                onChange={(event) => setEndTime(event.target.value)}
                required
                step="900"
                type="time"
                value={endTime}
              />
            </label>
          </div>

          <label className="schedule-form-field">
            <span>Room or location</span>
            <input
              autoComplete="off"
              onChange={(event) => setRoom(event.target.value)}
              placeholder="e.g. Laboratory 2"
              value={room}
            />
          </label>

          {error && <p className="schedule-modal__error" role="alert">{error}</p>}
        </div>

        <footer className="schedule-modal__actions">
          <button className="memphis-button memphis-button--secondary" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="memphis-button" type="submit">
            {classItem ? 'Save changes' : 'Add class'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
