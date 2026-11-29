import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'

function toDateInputValue(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDefaultDueDate() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return toDateInputValue(date.toISOString())
}

function dateInputToEndOfDayIso(dateValue) {
  if (!dateValue) return null
  const [year, month, day] = dateValue.split('-').map(Number)
  return new Date(year, month - 1, day, 23, 59, 0).toISOString()
}

export default function AssignmentModal({ assignment, subjects, onClose, onSaved }) {
  const dialogRef = useRef(null)
  const [title, setTitle] = useState(assignment?.title ?? '')
  const [subjectId, setSubjectId] = useState(assignment?.subjectId ?? subjects[0]?.id ?? '')
  const [description, setDescription] = useState(assignment?.description ?? '')
  const [dueDate, setDueDate] = useState(
    assignment ? toDateInputValue(assignment.dueDate) : getDefaultDueDate(),
  )
  const [priority, setPriority] = useState(assignment?.priority ?? 'medium')
  const [status, setStatus] = useState(assignment?.status ?? 'pending')
  const [submissionUrl, setSubmissionUrl] = useState(assignment?.submissionUrl ?? '')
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
      setError('Add a subject first before creating an assignment.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        title: title.trim(),
        subjectId,
        description: description.trim() || null,
        dueDate: dateInputToEndOfDayIso(dueDate),
        priority,
        status,
        submissionUrl: submissionUrl.trim() || null,
      }

      const response = assignment
        ? await apiClient.patch(`/assignments/${assignment.id}`, payload)
        : await apiClient.post('/assignments', payload)

      onSaved(response.data.data.assignment)
      onClose()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not save assignment.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      aria-labelledby="assignment-modal-title"
      className="assignment-modal"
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
      <header className="assignment-modal__header">
        <div>
          <span className="assignments-eyebrow">KEEP YOUR MOMENTUM</span>
          <h2 id="assignment-modal-title">{assignment ? 'Edit assignment' : 'Add assignment'}</h2>
          <p>Keep every deadline in sight.</p>
        </div>
        <button
          aria-label="Close assignment form"
          className="assignment-modal__close"
          onClick={onClose}
          type="button"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <form className="assignment-modal__form" onSubmit={handleSubmit}>
        <div className="assignment-modal__fields">
          <label className="assignment-form-field assignment-form-field--wide">
            <span>Assignment title</span>
            <input
              autoComplete="off"
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Database ERD Project"
              required
              value={title}
            />
          </label>

          <label className="assignment-form-field">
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

          <label className="assignment-form-field">
            <span>Due date</span>
            <input
              onChange={(event) => setDueDate(event.target.value)}
              type="date"
              value={dueDate}
            />
          </label>

          <label className="assignment-form-field assignment-form-field--wide">
            <span>Description</span>
            <textarea
              maxLength={2000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add notes or instructions"
              rows="3"
              value={description}
            />
          </label>

          <label className="assignment-form-field">
            <span>Priority</span>
            <select onChange={(event) => setPriority(event.target.value)} value={priority}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>

          <label className="assignment-form-field">
            <span>Status</span>
            <select onChange={(event) => setStatus(event.target.value)} value={status}>
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <label className="assignment-form-field assignment-form-field--wide">
            <span>Submission URL (optional)</span>
            <input
              autoComplete="off"
              onChange={(event) => setSubmissionUrl(event.target.value)}
              placeholder="https://..."
              type="url"
              value={submissionUrl}
            />
          </label>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="assignment-modal__actions">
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
            {isSubmitting ? 'Saving...' : assignment ? 'Save changes' : 'Add assignment'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
