import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

const days = [
  { label: 'M', name: 'Monday' },
  { label: 'T', name: 'Tuesday' },
  { label: 'W', name: 'Wednesday' },
  { label: 'TH', name: 'Thursday' },
  { label: 'F', name: 'Friday' },
  { label: 'S', name: 'Saturday' },
]

const colors = [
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
          {days.map((day) => {
            const inputId = `meeting-${meeting.id}-${day.name.toLowerCase()}`

            return (
              <label className="subject-day-picker__option" htmlFor={inputId} key={day.name}>
                <input
                  checked={meeting.selectedDays.includes(day.name)}
                  id={inputId}
                  aria-label={day.name}
                  onChange={() => onChange({
                    ...meeting,
                    selectedDays: meeting.selectedDays.includes(day.name)
                      ? meeting.selectedDays.filter((selectedDay) => selectedDay !== day.name)
                      : [...meeting.selectedDays, day.name],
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

export default function AddSubjectModal({ onClose }) {
  const dialogRef = useRef(null)
  const [meetings, setMeetings] = useState([createMeeting(1)])
  const [nextMeetingId, setNextMeetingId] = useState(2)
  const [selectedColor, setSelectedColor] = useState('yellow')
  const [notice, setNotice] = useState('')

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

  function handleSubmit(event) {
    event.preventDefault()
    setNotice('Preview only — subject details haven’t been saved.')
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
          <span className="subject-detail-eyebrow">CONCEPTUAL MODAL PREVIEW</span>
          <h2 id="add-subject-title">Add new subject</h2>
          <p>Add a subject to your study space.</p>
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
                <input autoComplete="off" name="name" placeholder="e.g. Database Management" required />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Subject code <span aria-hidden="true">*</span></span>
                <input autoComplete="off" name="code" placeholder="IT 301" required />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Units</span>
                <input max="10" min="1" name="units" placeholder="3" type="number" />
              </label>
            </div>
          </fieldset>

          <fieldset className="subject-form-section">
            <legend>Class information</legend>
            <div className="subject-form-grid">
              <label className="subject-form__field">
                <span className="subject-form__label">Professor / Instructor</span>
                <input autoComplete="off" name="professor" placeholder="Enter instructor name" />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Room</span>
                <input autoComplete="off" name="room" placeholder="Laboratory 2" />
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Semester <span aria-hidden="true">*</span></span>
                <select defaultValue="2nd Semester" name="semester" required>
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                  <option value="Summer">Summer</option>
                </select>
              </label>
              <label className="subject-form__field">
                <span className="subject-form__label">Academic year <span aria-hidden="true">*</span></span>
                <input
                  autoComplete="off"
                  defaultValue="2026-2027"
                  name="academicYear"
                  pattern="[0-9]{4}-[0-9]{4}"
                  placeholder="2026-2027"
                  required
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
              {colors.map((color) => (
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

          <p className="add-subject-form__preview-note">
            Example values are illustrative. This preview does not save subject records.
          </p>
          {notice && <p className="add-subject-form__notice" role="status">{notice}</p>}
        </div>

        <div className="add-subject-form__actions">
          <button className="memphis-button memphis-button--secondary" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="memphis-button" type="submit">Save subject</button>
        </div>
      </form>
    </dialog>
  )
}
