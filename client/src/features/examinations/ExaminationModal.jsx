import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { SUBJECTS } from '../subjects/subjectData.js'

export default function ExaminationModal({ examination, onClose, onSave }) {
  const dialogRef = useRef(null)
  const [title, setTitle] = useState(examination?.title ?? '')
  const [subjectId, setSubjectId] = useState(examination?.subjectId ?? SUBJECTS[0]?.id ?? '')
  const [date, setDate] = useState(examination?.date ?? '')
  const [time, setTime] = useState(examination?.time ?? '09:00')
  const [type, setType] = useState(examination?.type ?? 'Midterm examination')
  const [location, setLocation] = useState(examination?.location ?? '')
  const [description, setDescription] = useState(examination?.description ?? '')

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
    onSave({
      id: examination?.id ?? `examination-${Date.now()}`,
      title: title.trim(),
      subjectId,
      date,
      time,
      type,
      location: location.trim(),
      description: description.trim(),
      status: examination?.status ?? 'upcoming',
    })
  }

  return (
    <dialog
      aria-labelledby="examination-modal-title"
      className="examination-modal"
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
      <header className="examination-modal__header">
        <div>
          <span className="examinations-eyebrow">PREPARE WITH CONFIDENCE</span>
          <h2 id="examination-modal-title">
            {examination ? 'Edit examination' : 'Add examination'}
          </h2>
          <p>Keep the date, place, and coverage together.</p>
        </div>
        <button
          aria-label="Close examination form"
          className="examination-modal__close"
          onClick={onClose}
          type="button"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <form className="examination-modal__form" onSubmit={handleSubmit}>
        <div className="examination-modal__fields">
          <label className="examination-form-field examination-form-field--wide">
            <span>Exam title</span>
            <input
              autoComplete="off"
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Database Management Midterm"
              required
              value={title}
            />
          </label>

          <label className="examination-form-field">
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

          <label className="examination-form-field">
            <span>Exam type</span>
            <select onChange={(event) => setType(event.target.value)} value={type}>
              {[
                'Midterm examination',
                'Final examination',
                'Practical examination',
                'Written examination',
                'Quiz',
                'Oral examination',
                'Other',
              ].map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>

          <div className="examination-modal__date-time">
            <label className="examination-form-field">
              <span>Exam date</span>
              <input
                onChange={(event) => setDate(event.target.value)}
                required
                type="date"
                value={date}
              />
            </label>
            <label className="examination-form-field">
              <span>Exam time</span>
              <input
                onChange={(event) => setTime(event.target.value)}
                required
                type="time"
                value={time}
              />
            </label>
          </div>

          <label className="examination-form-field examination-form-field--wide">
            <span>Location</span>
            <input
              autoComplete="off"
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Room 201"
              value={location}
            />
          </label>

          <label className="examination-form-field examination-form-field--wide">
            <span>Description or coverage</span>
            <textarea
              maxLength={1000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add topics, chapters, or notes"
              rows="3"
              value={description}
            />
          </label>
        </div>

        <footer className="examination-modal__actions">
          <button className="memphis-button memphis-button--secondary" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="memphis-button" type="submit">
            {examination ? 'Save changes' : 'Add examination'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
