import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { SUBJECTS } from '../subjects/subjectData.js'

function getDefaultDueDate() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function AssignmentModal({ assignment, onClose, onSave }) {
  const dialogRef = useRef(null)
  const [title, setTitle] = useState(assignment?.title ?? '')
  const [subjectId, setSubjectId] = useState(assignment?.subjectId ?? SUBJECTS[0]?.id ?? '')
  const [type, setType] = useState(assignment?.type ?? 'Assignment')
  const [description, setDescription] = useState(assignment?.description ?? '')
  const [dueDate, setDueDate] = useState(assignment?.dueDate ?? getDefaultDueDate())
  const [priority, setPriority] = useState(assignment?.priority ?? 'medium')
  const [status, setStatus] = useState(assignment?.status ?? 'pending')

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
      id: assignment?.id ?? `assignment-${Date.now()}`,
      title: title.trim(),
      subjectId,
      type,
      description: description.trim(),
      dueDate,
      priority,
      status,
    })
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

          <label className="assignment-form-field">
            <span>Type</span>
            <select onChange={(event) => setType(event.target.value)} value={type}>
              {['Assignment', 'Project', 'Activity', 'Worksheet', 'Quiz', 'Reading', 'Lab', 'Other']
                .map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>

          <label className="assignment-form-field assignment-form-field--wide">
            <span>Description</span>
            <textarea
              maxLength={1000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add notes or instructions"
              rows="3"
              value={description}
            />
          </label>

          <label className="assignment-form-field">
            <span>Due date</span>
            <input
              onChange={(event) => setDueDate(event.target.value)}
              required
              type="date"
              value={dueDate}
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
        </div>

        <footer className="assignment-modal__actions">
          <button className="memphis-button memphis-button--secondary" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="memphis-button" type="submit">
            {assignment ? 'Save changes' : 'Add assignment'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
