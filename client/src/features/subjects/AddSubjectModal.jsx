import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'

const DAYS = [
  { label: 'M', name: 'Monday', dayOfWeek: 1 },
  { label: 'T', name: 'Tuesday', dayOfWeek: 2 },
  { label: 'W', name: 'Wednesday', dayOfWeek: 3 },
  { label: 'TH', name: 'Thursday', dayOfWeek: 4 },
  { label: 'F', name: 'Friday', dayOfWeek: 5 },
  { label: 'S', name: 'Saturday', dayOfWeek: 6 },
]

const COLORS = [
  { name: 'Pink', value: 'pink', background: 'var(--memphis-pink)' },
  { name: 'Yellow', value: 'yellow', background: 'var(--memphis-yellow)' },
  { name: 'Teal', value: 'teal', background: 'var(--memphis-teal)' },
  { name: 'Periwinkle', value: 'periwinkle', background: 'var(--memphis-periwinkle)' },
  { name: 'Coral', value: 'coral', background: 'var(--memphis-coral)' },
  { name: 'Aqua', value: 'aqua', background: 'var(--memphis-aqua)' },
  { name: 'Sky blue', value: 'blue', background: 'var(--memphis-blue)' },
  { name: 'Mint', value: 'mint', background: 'var(--memphis-mint)' },
  { name: 'Lavender', value: 'lilac', background: 'var(--memphis-lilac)' },
]

function createMeeting(id) {
  return { id, selectedDays: [], startTime: '08:00', endTime: '09:30' }
}

function MeetingFields({ meeting, index, onChange, onRemove }) {
  return (
    <fieldset className="subject-meeting">
      <legend>Meeting {index + 1}</legend>
      <button
        aria-label={`Remove meeting ${index + 1}`}
        className="subject-meeting__remove"
        onClick={() => onRemove(meeting.id)}
        type="button"
      >
        Remove
      </button>

      <div className="subject-meeting__days">
        <span className="subject-form__label">Days</span>
        <div className="subject-day-picker">
          {DAYS.map((day) => {
            const inputId = `meeting-${meeting.id}-${day.name.toLowerCase()}`

            return (
              <label className="subject-day-picker__option" htmlFor={inputId} key={day.name}>
                <input
                  checked={meeting.selectedDays.includes(day.dayOfWeek)}
                  id={inputId}
                  aria-label={day.name}
                  onChange={() => onChange({
                    ...meeting,
                    selectedDays: meeting.selectedDays.includes(day.dayOfWeek)
                      ? meeting.selectedDays.filter((selectedDay) => selectedDay !== day.dayOfWeek)
                      : [...meeting.selectedDays, day.dayOfWeek],
                  })}
                  type="checkbox"
                />
                <span aria-label={day.name}>{day.label}</span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="subject-meeting__times">
        <label className="subject-form__field">
          <span className="subject-form__label">Start time</span>
          <input
            onChange={(event) => onChange({ ...meeting, startTime: event.target.value })}
            type="time"
            value={meeting.startTime}
          />
        </label>
        <label className="subject-form__field">
          <span className="subject-form__label">End time</span>
          <input
            onChange={(event) => onChange({ ...meeting, endTime: event.target.value })}
            type="time"
            value={meeting.endTime}
          />
        </label>
      </div>
    </fieldset>
  )
}

export default function AddSubjectModal({ onClose, onCreated }) {
  const dialogRef = useRef(null)
  const [subjectName, setSubjectName] = useState('')
  const [subjectCode, setSubjectCode] = useState('')
  const [units, setUnits] = useState('')
  const [instructor, setInstructor] = useState('')
  const [room, setRoom] = useState('')
  const [semester, setSemester] = useState('2nd Semester')
  const [academicYear, setAcademicYear] = useState('2026-2027')
  const [meetings, setMeetings] = useState([createMeeting(1)])
  const [nextMeetingId, setNextMeetingId] = useState(2)
  const [selectedColor, setSelectedColor] = useState('yellow')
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

  function updateMeeting(updatedMeeting) {
    setMeetings((currentMeetings) => currentMeetings.map((meeting) => (
      meeting.id === updatedMeeting.id ? updatedMeeting : meeting
    )))
  }

  function addMeeting() {
    setMeetings((currentMeetings) => [...currentMeetings, createMeeting(nextMeetingId)])
    setNextMeetingId((currentId) => currentId + 1)
  }

  function removeMeeting(meetingId) {
    setMeetings((currentMeetings) => currentMeetings.filter(({ id }) => id !== meetingId))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const schedules = []
    for (const meeting of meetings) {
      if (meeting.selectedDays.length === 0) continue
      if (meeting.endTime <= meeting.startTime) {
        setError('Each class meeting end time must be later than its start time.')
        return
      }
      for (const dayOfWeek of meeting.selectedDays) {
        schedules.push({
          dayOfWeek,
          startTime: meeting.startTime,
          endTime: meeting.endTime,
          room: room.trim() || null,
        })
      }
    }

    setIsSubmitting(true)
    try {
      const response = await apiClient.post('/subjects', {
        subjectName: subjectName.trim(),
        subjectCode: subjectCode.trim(),
        units: units === '' ? null : Number(units),
        instructor: instructor.trim() || null,
        room: room.trim() || null,
        semester,
        academicYear: academicYear.trim(),
        color: selectedColor,
        schedules,
      })

      onCreated(response.data.data.subject)
      onClose()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not save subject.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      aria-labelledby="add-subject-title"
      className="add-subject-dialog"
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
      <div className="add-subject-modal__header">
        <div>
          <span className="subject-detail-eyebrow">NEW COURSE</span>
          <h2 id="add-subject-title">Add new subject</h2>
          <p>Add a subject and its class meetings to your study space.</p>
        </div>
        <button className="add-subject-modal__close" onClick={onClose} type="button">
          <X size={17} aria-hidden="true" />
          Close
        </button>
      </div>

      <form className="add-subject-form" onSubmit={handleSubmit}>
        <div className="add-subject-form__body">
          <fieldset className="subject-form-section">
            <legend>Subject information</legend>
            <div className="subject-form-grid">
              <label className="subject-form__field subject-form__field--wide">
                <span className="subject-form__label">Subject name <span aria-hidden="true">*</span></span>
                <input
                  autoComplete="off"
                  maxLength={120}
                  name="name"
                  onChange={(event) => setSubjectName(event.target.value)}
                  placeholder="e.g. Database Management"
                  required
                  value={subjectName}
                />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Subject code <span aria-hidden="true">*</span></span>
                <input
                  autoComplete="off"
                  maxLength={30}
                  name="code"
                  onChange={(event) => setSubjectCode(event.target.value)}
                  placeholder="IT 301"
                  required
                  value={subjectCode}
                />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Units</span>
                <input
                  max="30"
                  min="0.5"
                  name="units"
                  onChange={(event) => setUnits(event.target.value)}
                  placeholder="3"
                  step="0.5"
                  type="number"
                  value={units}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="subject-form-section">
            <legend>Class information</legend>
            <div className="subject-form-grid">
              <label className="subject-form__field">
                <span className="subject-form__label">Professor / Instructor</span>
                <input
                  autoComplete="off"
                  maxLength={120}
                  name="professor"
                  onChange={(event) => setInstructor(event.target.value)}
                  placeholder="Enter instructor name"
                  value={instructor}
                />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Room</span>
                <input
                  autoComplete="off"
                  maxLength={80}
                  name="room"
                  onChange={(event) => setRoom(event.target.value)}
                  placeholder="Laboratory 2"
                  value={room}
                />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Semester <span aria-hidden="true">*</span></span>
                <select
                  name="semester"
                  onChange={(event) => setSemester(event.target.value)}
                  required
                  value={semester}
                >
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                  <option value="Summer">Summer</option>
                </select>
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Academic year <span aria-hidden="true">*</span></span>
                <input
                  autoComplete="off"
                  maxLength={20}
                  name="academicYear"
                  onChange={(event) => setAcademicYear(event.target.value)}
                  pattern="[0-9]{4}-[0-9]{4}"
                  placeholder="2026-2027"
                  required
                  value={academicYear}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="subject-form-section">
            <legend>Class schedule</legend>
            <p className="subject-form-section__description">
              Add one or more class meeting times. Schedules are optional.
            </p>
            {meetings.length > 0 ? (
              <div className="subject-meetings">
                {meetings.map((meeting, index) => (
                  <MeetingFields
                    index={index}
                    key={meeting.id}
                    meeting={meeting}
                    onChange={updateMeeting}
                    onRemove={removeMeeting}
                  />
                ))}
              </div>
            ) : (
              <p className="subject-meetings-empty">No class meetings added.</p>
            )}
            <button className="subject-add-meeting" onClick={addMeeting} type="button">
              + Add another meeting time
            </button>
          </fieldset>

          <fieldset className="subject-form-section subject-color-section">
            <legend>Subject color</legend>
            <div className="subject-color-picker">
              {COLORS.map((color) => (
                <label className="subject-color-picker__option" key={color.name}>
                  <input
                    checked={selectedColor === color.value}
                    name="subjectColor"
                    onChange={() => setSelectedColor(color.value)}
                    type="radio"
                    value={color.value}
                  />
                  <span
                    aria-hidden="true"
                    className="subject-color-picker__swatch"
                    style={{ backgroundColor: color.background }}
                  />
                  <span className="visually-hidden">{color.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="add-subject-form__actions">
          <button
            className="memphis-button memphis-button--secondary"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button className="memphis-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Saving...' : 'Save subject'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
