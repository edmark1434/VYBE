import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { SUBJECTS } from '../subjects/subjectData.js'
import AssignmentModal from './AssignmentModal.jsx'
import { INITIAL_ASSIGNMENTS } from './assignmentData.js'

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

function getSubject(subjectId) {
  return SUBJECTS.find((subject) => subject.id === subjectId)
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDueDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function formatStatus(status) {
  return {
    pending: 'Pending',
    in_progress: 'In progress',
    completed: 'Completed',
  }[status]
}

function AssignmentCard({
  assignment,
  confirmDelete,
  onComplete,
  onConfirmDelete,
  onDelete,
  onEdit,
}) {
  const subject = getSubject(assignment.subjectId)
  const isComplete = assignment.status === 'completed'
  const isOverdue = !isComplete && assignment.dueDate < getLocalDateString()

  return (
    <article className="assignment-card">
      <span
        aria-hidden="true"
        className={`assignment-card__accent assignment-card__accent--${subject?.tone ?? 'yellow'}`}
      />
      <div className="assignment-card__main">
        <div className="assignment-card__topline">
          <div className="assignment-card__title-block">
            <h3>{assignment.title}</h3>
            <p className="assignment-card__course">
              <strong>{subject?.code ?? 'Subject'}</strong>
              <span aria-hidden="true">·</span>
              <span>{assignment.type}</span>
              <span aria-hidden="true">·</span>
              <span className={`assignment-priority assignment-priority--${assignment.priority}`}>
                {assignment.priority} priority
              </span>
            </p>
          </div>
          <div className="assignment-card__edit-actions">
            <button
              aria-label={`Edit ${assignment.title}`}
              className="assignment-icon-button"
              onClick={() => onEdit(assignment)}
              type="button"
            >
              <Pencil size={17} aria-hidden="true" />
            </button>
            <button
              aria-label={`Delete ${assignment.title}`}
              className="assignment-icon-button assignment-icon-button--delete"
              onClick={() => onDelete(assignment.id)}
              type="button"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        {assignment.description && (
          <p className="assignment-card__description">{assignment.description}</p>
        )}

        <div className="assignment-card__details">
          <span className={isOverdue ? 'assignment-card__due assignment-card__due--overdue' : 'assignment-card__due'}>
            <CalendarDays size={15} aria-hidden="true" />
            {isOverdue ? 'Overdue · ' : 'Due · '}{formatDueDate(assignment.dueDate)}
          </span>
          <span className={`assignment-status assignment-status--${assignment.status}`}>
            {formatStatus(assignment.status)}
          </span>
        </div>

        {confirmDelete ? (
          <div className="assignment-delete-confirm" role="group" aria-label={`Delete ${assignment.title}`}>
            <span>Delete this assignment?</span>
            <button onClick={() => onConfirmDelete(assignment.id)} type="button">Delete</button>
            <button onClick={() => onDelete(null)} type="button">Cancel</button>
          </div>
        ) : (
          <button
            aria-pressed={isComplete}
            className={isComplete ? 'assignment-complete assignment-complete--done' : 'assignment-complete'}
            onClick={() => onComplete(assignment)}
            type="button"
          >
            <Check size={16} aria-hidden="true" />
            {isComplete ? 'Reopen' : 'Mark complete'}
          </button>
        )}
      </div>
    </article>
  )
}

function AssignmentSection({
  assignments,
  confirmDeleteId,
  emptyMessage,
  onComplete,
  onConfirmDelete,
  onDelete,
  onEdit,
  title,
}) {
  return (
    <section className="assignment-section" aria-label={title}>
      <div className="assignment-section__heading">
        <h2>{title}</h2>
        <span>{assignments.length}</span>
      </div>
      {assignments.length ? (
        <div className="assignment-list">
          {assignments.map((assignment) => (
            <AssignmentCard
              assignment={assignment}
              confirmDelete={confirmDeleteId === assignment.id}
              key={assignment.id}
              onComplete={onComplete}
              onConfirmDelete={onConfirmDelete}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </div>
      ) : (
        <p className="assignment-empty">{emptyMessage}</p>
      )}
    </section>
  )
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS)
  const [query, setQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('dueDate')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const counts = useMemo(() => ({
    all: assignments.length,
    pending: assignments.filter((item) => item.status !== 'completed').length,
    completed: assignments.filter((item) => item.status === 'completed').length,
  }), [assignments])

  const visibleAssignments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return assignments
      .filter((assignment) => {
        const subject = getSubject(assignment.subjectId)
        const matchesSubject = subjectFilter === 'all' || assignment.subjectId === subjectFilter
        const matchesStatus = statusFilter === 'all'
          || (statusFilter === 'pending' && assignment.status !== 'completed')
          || assignment.status === statusFilter
        const searchableText = [
          assignment.title,
          assignment.description,
          assignment.type,
          subject?.code,
          subject?.name,
        ].filter(Boolean).join(' ').toLowerCase()

        return matchesSubject && matchesStatus && searchableText.includes(normalizedQuery)
      })
      .sort((first, second) => {
        if (sortBy === 'priority') {
          return PRIORITY_ORDER[first.priority] - PRIORITY_ORDER[second.priority]
            || first.dueDate.localeCompare(second.dueDate)
        }
        if (sortBy === 'title') return first.title.localeCompare(second.title)
        if (sortBy === 'dueDateDescending') return second.dueDate.localeCompare(first.dueDate)
        return first.dueDate.localeCompare(second.dueDate)
      })
  }, [assignments, query, sortBy, statusFilter, subjectFilter])

  const upcomingAssignments = visibleAssignments.filter((item) => item.status !== 'completed')
  const completedAssignments = visibleAssignments.filter((item) => item.status === 'completed')

  function openCreateModal() {
    setEditingAssignment(null)
    setIsModalOpen(true)
  }

  function openEditModal(assignment) {
    setEditingAssignment(assignment)
    setIsModalOpen(true)
  }

  function closeModal() {
    setEditingAssignment(null)
    setIsModalOpen(false)
  }

  function saveAssignment(updatedAssignment) {
    setAssignments((currentAssignments) => {
      const exists = currentAssignments.some(({ id }) => id === updatedAssignment.id)
      return exists
        ? currentAssignments.map((item) => item.id === updatedAssignment.id ? updatedAssignment : item)
        : [...currentAssignments, updatedAssignment]
    })
    closeModal()
    setConfirmDeleteId(null)
  }

  function updateAssignmentStatus(assignment) {
    const status = assignment.status === 'completed' ? 'pending' : 'completed'
    setAssignments((currentAssignments) => currentAssignments.map((item) => (
      item.id === assignment.id ? { ...item, status } : item
    )))
  }

  function deleteAssignment(assignmentId) {
    if (assignmentId === null) {
      setConfirmDeleteId(null)
      return
    }
    setConfirmDeleteId(assignmentId)
  }

  function confirmDeleteAssignment(assignmentId) {
    setAssignments((currentAssignments) => currentAssignments.filter(({ id }) => id !== assignmentId))
    setConfirmDeleteId(null)
  }

  return (
    <div className="assignments-page">
      <WorkspaceSidebar activeSection="assignments" />

      <main className="assignments-main">
        <div className="assignments-content">
          <header className="assignments-heading">
            <div>
              <span className="assignments-eyebrow">STAY ON TOP OF YOUR WORK</span>
              <h1>Assignments</h1>
              <p>Keep track of everything you need to submit.</p>
            </div>
            <button className="memphis-button assignments-add-button" onClick={openCreateModal} type="button">
              <Plus size={19} aria-hidden="true" />
              Add assignment
            </button>
          </header>

          <section className="assignment-stats" aria-label="Assignment totals">
            {[
              { key: 'all', label: 'All', count: counts.all, tone: 'pink' },
              { key: 'pending', label: 'Pending', count: counts.pending, tone: 'yellow' },
              { key: 'completed', label: 'Done', count: counts.completed, tone: 'teal' },
            ].map(({ key, label, count, tone }) => (
              <button
                aria-pressed={statusFilter === key}
                className={`assignment-stat assignment-stat--${tone}${statusFilter === key ? ' assignment-stat--selected' : ''}`}
                key={key}
                onClick={() => setStatusFilter(key)}
                type="button"
              >
                <span>{label}</span>
                <strong>{count}</strong>
              </button>
            ))}
          </section>

          <section className="assignments-filters" aria-label="Filter assignments">
            <label className="assignments-search">
              <Search size={18} aria-hidden="true" />
              <span className="visually-hidden">Search assignments</span>
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search assignments..."
                type="search"
                value={query}
              />
            </label>
            <label className="assignments-filter">
              <span className="visually-hidden">Filter by subject</span>
              <select onChange={(event) => setSubjectFilter(event.target.value)} value={subjectFilter}>
                <option value="all">All subjects</option>
                {SUBJECTS.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.code}</option>
                ))}
              </select>
            </label>
            <label className="assignments-filter">
              <span className="visually-hidden">Filter by status</span>
              <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label className="assignments-filter">
              <span className="visually-hidden">Sort assignments</span>
              <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
                <option value="dueDate">Due date: soonest</option>
                <option value="dueDateDescending">Due date: latest</option>
                <option value="priority">Priority</option>
                <option value="title">Title</option>
              </select>
            </label>
          </section>

          <AssignmentSection
            assignments={upcomingAssignments}
            confirmDeleteId={confirmDeleteId}
            emptyMessage="No upcoming assignments match these filters."
            onComplete={updateAssignmentStatus}
            onConfirmDelete={confirmDeleteAssignment}
            onDelete={deleteAssignment}
            onEdit={openEditModal}
            title="Upcoming"
          />

          <AssignmentSection
            assignments={completedAssignments}
            confirmDeleteId={confirmDeleteId}
            emptyMessage="No completed assignments match these filters."
            onComplete={updateAssignmentStatus}
            onConfirmDelete={confirmDeleteAssignment}
            onDelete={deleteAssignment}
            onEdit={openEditModal}
            title="Completed"
          />

          <p className="assignments-preview-note">
            Sample assignments. Changes are temporary and won&apos;t be saved after refresh.
          </p>
        </div>
      </main>

      {isModalOpen && (
        <AssignmentModal
          assignment={editingAssignment}
          onClose={closeModal}
          onSave={saveAssignment}
        />
      )}
      <span className="visually-hidden" aria-live="polite">
        {assignments.length} assignments total. {counts.pending} pending and {counts.completed} completed.
      </span>
    </div>
  )
}
