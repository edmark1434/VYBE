import { useEffect, useRef, useState } from 'react'
import { Trash2, X } from 'lucide-react'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import { SCHEDULE_DAYS } from './scheduleData.js'

export default function ClassModal({
  classItem,
  defaultDay,
  subjects,
  onClose,
  onSaved,
  onDeleted,
}) {
  const dialogRef = useRef(null)
  const [subjectId, setSubjectId] = useState(classItem?.subjectId ?? subjects[0]?.id ?? '')
  const [dayOfWeek, setDayOfWeek] = useState(String(classItem?.dayOfWeek ?? defaultDay))
  const [startTime, setStartTime] = useState(classItem?.startTime ?? '08:00')
  const [endTime, setEndTime] = useState(classItem?.endTime ?? '09:30')
  const [room, setRoom] = useState(classItem?.room ?? '')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return undefined

    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!subjectId) {
      setError('Create a subject first before adding a class meeting.')
      return
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        subjectId,
        dayOfWeek: Number(dayOfWeek),
        startTime,
        endTime,
        room: room.trim() || null,
      }

      const response = classItem
        ? await apiClient.patch(`/schedules/${classItem.id}`, payload)
        : await apiClient.post('/schedules', payload)

      onSaved(response.data.data.schedule)
      onClose()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not save class meeting.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!classItem) return
    setIsSubmitting(true)
    setError('')
    try {
      await apiClient.delete(`/schedules/${classItem.id}`)
      onDeleted(classItem.id)
      onClose()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete class meeting.'))
      setIsSubmitting(false)
    }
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
              disabled={subjects.length === 0}
              onChange={(event) => setSubjectId(event.target.value)}
              required
              value={subjectId}
            >
              {subjects.length === 0 ? (
                <option value="">No subjects available</option>
              ) : (
                subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subjectCode} — {subject.subjectName}
                  </option>
                ))
              )}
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
                onChange={(event) => setStartTime(event.target.value)}
                required
                type="time"
                value={startTime}
              />
            </label>
            <label className="schedule-form-field">
              <span>End time</span>
              <input
                onChange={(event) => setEndTime(event.target.value)}
                required
                type="time"
                value={endTime}
              />
            </label>
          </div>

          <label className="schedule-form-field">
            <span>Room or location</span>
            <input
              autoComplete="off"
              maxLength={80}
              onChange={(event) => setRoom(event.target.value)}
              placeholder="e.g. Laboratory 2"
              value={room}
            />
          </label>

          {error && <p className="schedule-modal__error" role="alert">{error}</p>}
        </div>

        <footer className="schedule-modal__actions">
          {classItem && (
            <button
              className="memphis-button memphis-button--secondary"
              disabled={isSubmitting}
              onClick={handleDelete}
              type="button"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete
            </button>
          )}
          <button
            className="memphis-button memphis-button--secondary"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="memphis-button"
            disabled={isSubmitting || subjects.length === 0}
            type="submit"
          >
            {isSubmitting ? 'Saving...' : classItem ? 'Save changes' : 'Add class'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
