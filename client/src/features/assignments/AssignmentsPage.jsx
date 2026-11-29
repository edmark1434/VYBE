import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import AssignmentModal from './AssignmentModal.jsx'

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

function formatDueDate(value) {
  if (!value) return 'No due date'
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
  }).format(new Date(value))
}

function formatStatus(status) {
  return {
    pending: 'Pending',
    in_progress: 'In progress',
    completed: 'Completed',
  }[status] ?? status
}

function AssignmentCard({
  assignment,
  confirmDelete,
  isBusy,
  onComplete,
  onConfirmDelete,
  onDelete,
  onEdit,
}) {
  const isComplete = assignment.status === 'completed'
  const isOverdue = !isComplete && assignment.dueDate && new Date(assignment.dueDate) < new Date()

  return (
    <article className="assignment-card">
      <span
        aria-hidden="true"
        className={`assignment-card__accent assignment-card__accent--${assignment.subjectColor || 'yellow'}`}
      />
      <div className="assignment-card__main">
        <div className="assignment-card__topline">
          <div className="assignment-card__title-block">
            <h3>{assignment.title}</h3>
            <p className="assignment-card__course">
              <strong>{assignment.subjectCode || 'Subject'}</strong>
              <span aria-hidden="true">·</span>
              <span>{assignment.subjectName}</span>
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
              disabled={isBusy}
              onClick={() => onEdit(assignment)}
              type="button"
            >
              <Pencil size={17} aria-hidden="true" />
            </button>
            <button
              aria-label={`Delete ${assignment.title}`}
              className="assignment-icon-button assignment-icon-button--delete"
              disabled={isBusy}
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
            <button disabled={isBusy} onClick={() => onConfirmDelete(assignment.id)} type="button">
              Delete
            </button>
            <button disabled={isBusy} onClick={() => onDelete(null)} type="button">
              Cancel
            </button>
          </div>
        ) : (
          <button
            aria-pressed={isComplete}
            className={isComplete ? 'assignment-complete assignment-complete--done' : 'assignment-complete'}
            disabled={isBusy}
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
  busyId,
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
              isBusy={busyId === assignment.id}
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
  const [subjects, setSubjects] = useState([])
  const [assignments, setAssignments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [query, setQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('dueDate')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  useEffect(() => {
    let active = true

    Promise.all([apiClient.get('/subjects'), apiClient.get('/assignments')])
      .then(([subjectsRes, assignmentsRes]) => {
        if (!active) return
        setSubjects(subjectsRes.data.data.subjects)
        setAssignments(assignmentsRes.data.data.assignments)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load assignments.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const counts = useMemo(() => ({
    all: assignments.length,
    pending: assignments.filter((item) => item.status !== 'completed').length,
    completed: assignments.filter((item) => item.status === 'completed').length,
  }), [assignments])

  const visibleAssignments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return assignments
      .filter((assignment) => {
        const matchesSubject = subjectFilter === 'all' || assignment.subjectId === subjectFilter
        const matchesStatus = statusFilter === 'all'
          || (statusFilter === 'pending' && assignment.status !== 'completed')
          || assignment.status === statusFilter
        const searchableText = [
          assignment.title,
          assignment.description,
          assignment.subjectCode,
          assignment.subjectName,
        ].filter(Boolean).join(' ').toLowerCase()

        return matchesSubject && matchesStatus && searchableText.includes(normalizedQuery)
      })
      .sort((first, second) => {
        const firstDate = first.dueDate || '9999-12-31T23:59:59.000Z'
        const secondDate = second.dueDate || '9999-12-31T23:59:59.000Z'

        if (sortBy === 'priority') {
          return PRIORITY_ORDER[first.priority] - PRIORITY_ORDER[second.priority]
            || firstDate.localeCompare(secondDate)
        }
        if (sortBy === 'title') return first.title.localeCompare(second.title)
        if (sortBy === 'dueDateDescending') return secondDate.localeCompare(firstDate)
        return firstDate.localeCompare(secondDate)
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

  function handleSaved(savedAssignment) {
    setAssignments((currentAssignments) => {
      const exists = currentAssignments.some(({ id }) => id === savedAssignment.id)
      return exists
        ? currentAssignments.map((item) => (item.id === savedAssignment.id ? savedAssignment : item))
        : [...currentAssignments, savedAssignment]
    })
    setConfirmDeleteId(null)
  }

  async function updateAssignmentStatus(assignment) {
    const nextStatus = assignment.status === 'completed' ? 'pending' : 'completed'
    setBusyId(assignment.id)
    setError('')
    try {
      const response = await apiClient.patch(`/assignments/${assignment.id}`, {
        status: nextStatus,
      })
      const updated = response.data.data.assignment
      setAssignments((currentAssignments) => currentAssignments.map((item) => (
        item.id === updated.id ? updated : item
      )))
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update assignment status.'))
    } finally {
      setBusyId(null)
    }
  }

  function requestDelete(assignmentId) {
    setConfirmDeleteId(assignmentId)
  }

  async function confirmDeleteAssignment(assignmentId) {
    setBusyId(assignmentId)
    setError('')
    try {
      await apiClient.delete(`/assignments/${assignmentId}`)
      setAssignments((currentAssignments) => currentAssignments.filter(({ id }) => id !== assignmentId))
      setConfirmDeleteId(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete assignment.'))
    } finally {
      setBusyId(null)
    }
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
            <button
              className="memphis-button assignments-add-button"
              disabled={subjects.length === 0}
              onClick={openCreateModal}
              title={subjects.length === 0 ? 'Add a subject first' : undefined}
              type="button"
            >
              <Plus size={19} aria-hidden="true" />
              Add assignment
            </button>
          </header>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          {!isLoading && subjects.length === 0 && (
            <p className="api-status api-status--info">
              Add a subject on the Subjects page first so you can track assignments for it.
            </p>
          )}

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
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.subjectCode}</option>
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

          {isLoading ? (
            <p className="assignment-empty" role="status">Loading your assignments...</p>
          ) : (
            <>
              <AssignmentSection
                assignments={upcomingAssignments}
                busyId={busyId}
                confirmDeleteId={confirmDeleteId}
                emptyMessage="No upcoming assignments match these filters."
                onComplete={updateAssignmentStatus}
                onConfirmDelete={confirmDeleteAssignment}
                onDelete={requestDelete}
                onEdit={openEditModal}
                title="Upcoming"
              />

              <AssignmentSection
                assignments={completedAssignments}
                busyId={busyId}
                confirmDeleteId={confirmDeleteId}
                emptyMessage="No completed assignments match these filters."
                onComplete={updateAssignmentStatus}
                onConfirmDelete={confirmDeleteAssignment}
                onDelete={requestDelete}
                onEdit={openEditModal}
                title="Completed"
              />
            </>
          )}
        </div>
      </main>

      {isModalOpen && (
        <AssignmentModal
          assignment={editingAssignment}
          onClose={closeModal}
          onSaved={handleSaved}
          subjects={subjects}
        />
      )}
      <span className="visually-hidden" aria-live="polite">
        {assignments.length} assignments total. {counts.pending} pending and {counts.completed} completed.
      </span>
    </div>
  )
}
