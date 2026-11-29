import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'

const EXAM_TYPES = [
  { value: 'quiz', label: 'Quiz' },
  { value: 'midterm', label: 'Midterm examination' },
  { value: 'final', label: 'Final examination' },
]

function extractLocalDate(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function extractLocalTime(isoString) {
  if (!isoString) return '09:00'
  const date = new Date(isoString)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function combineDateAndTimeToIso(dateValue, timeValue) {
  const [year, month, day] = dateValue.split('-').map(Number)
  const [hours, minutes] = timeValue.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes, 0).toISOString()
}

export default function ExaminationModal({ examination, subjects, onClose, onSaved }) {
  const dialogRef = useRef(null)
  const [title, setTitle] = useState(examination?.title ?? '')
  const [subjectId, setSubjectId] = useState(examination?.subjectId ?? subjects[0]?.id ?? '')
  const [date, setDate] = useState(extractLocalDate(examination?.examDate))
  const [time, setTime] = useState(extractLocalTime(examination?.examDate))
  const [examType, setExamType] = useState(examination?.examType ?? 'midterm')
  const [location, setLocation] = useState(examination?.location ?? '')
  const [coverage, setCoverage] = useState(examination?.coverage ?? '')
  const [notes, setNotes] = useState(examination?.notes ?? '')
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
      setError('Add a subject first before scheduling an examination.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        title: title.trim(),
        subjectId,
        examType,
        examDate: combineDateAndTimeToIso(date, time),
        location: location.trim() || null,
        coverage: coverage.trim() || null,
        notes: notes.trim() || null,
      }

      const response = examination
        ? await apiClient.patch(`/examinations/${examination.id}`, payload)
        : await apiClient.post('/examinations', payload)

      onSaved(response.data.data.examination)
      onClose()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not save examination.'))
    } finally {
      setIsSubmitting(false)
    }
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

          <label className="examination-form-field">
            <span>Exam type</span>
            <select onChange={(event) => setExamType(event.target.value)} value={examType}>
              {EXAM_TYPES.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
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
              maxLength={120}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Room 201"
              value={location}
            />
          </label>

          <label className="examination-form-field examination-form-field--wide">
            <span>Coverage</span>
            <textarea
              maxLength={2000}
              onChange={(event) => setCoverage(event.target.value)}
              placeholder="Topics or chapters covered"
              rows="2"
              value={coverage}
            />
          </label>

          <label className="examination-form-field examination-form-field--wide">
            <span>Notes (optional)</span>
            <textarea
              maxLength={2000}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Bring calculator, review formulas, etc."
              rows="2"
              value={notes}
            />
          </label>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="examination-modal__actions">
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
            {isSubmitting ? 'Saving...' : examination ? 'Save changes' : 'Add examination'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
