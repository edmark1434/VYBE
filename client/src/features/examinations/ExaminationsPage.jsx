import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import ExaminationModal from './ExaminationModal.jsx'

const DAY_MS = 24 * 60 * 60 * 1000

const EXAM_TYPE_LABELS = {
  quiz: 'Quiz',
  midterm: 'Midterm examination',
  final: 'Final examination',
}

function daysUntil(isoDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(isoDate)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / DAY_MS)
}

function formatExamDate(isoDate, includeYear = false) {
  const date = new Date(isoDate)
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(date)
  const timeLabel = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
  return `${dateLabel} · ${timeLabel}`
}

function NextExam({ examination, onEdit }) {
  if (!examination) {
    return (
      <section className="exam-next exam-next--empty" aria-label="Next exam">
        <div>
          <span className="examinations-eyebrow">NEXT EXAM</span>
          <h2>No upcoming exams</h2>
          <p>Add an examination to see your countdown here.</p>
        </div>
        <CalendarDays size={36} aria-hidden="true" />
      </section>
    )
  }

  const countdown = daysUntil(examination.examDate)

  return (
    <section className="exam-next" aria-label="Next exam">
      <div className="exam-next__details">
        <span className="examinations-eyebrow">NEXT EXAM</span>
        <h2>{examination.subjectName || examination.title}</h2>
        <p>{EXAM_TYPE_LABELS[examination.examType] ?? examination.examType}</p>
        <span className="exam-next__datetime">
          <CalendarDays size={17} aria-hidden="true" />
          {formatExamDate(examination.examDate)}
        </span>
        <span className="exam-next__location">
          <MapPin size={16} aria-hidden="true" />
          {examination.location || 'Location to be announced'}
        </span>
      </div>
      <div className="exam-next__countdown">
        <span>{countdown === 0 ? 'EXAM DAY' : 'COUNTDOWN'}</span>
        <strong>{Math.max(countdown, 0)}</strong>
        <small>{countdown === 1 ? 'day left' : countdown <= 0 ? 'today' : 'days left'}</small>
      </div>
      <button
        aria-label={`Edit ${examination.title}`}
        className="exam-next__edit"
        onClick={() => onEdit(examination)}
        type="button"
      >
        <Pencil size={17} aria-hidden="true" />
      </button>
    </section>
  )
}

function ExaminationCard({
  confirmDelete,
  examination,
  isBusy,
  onConfirmDelete,
  onDelete,
  onEdit,
}) {
  return (
    <article className="examination-card">
      <span
        aria-hidden="true"
        className={`examination-card__accent examination-card__accent--${examination.subjectColor || 'yellow'}`}
      />
      <div className="examination-card__main">
        <div className="examination-card__topline">
          <div>
            <p className="examination-card__subject">
              <strong>{examination.subjectCode || 'Subject'}</strong>
              <span aria-hidden="true">·</span>
              <span>{examination.subjectName || examination.title}</span>
            </p>
            <h3>{examination.title}</h3>
          </div>
          <div className="examination-card__actions">
            <button
              aria-label={`Edit ${examination.title}`}
              className="examination-icon-button"
              disabled={isBusy}
              onClick={() => onEdit(examination)}
              type="button"
            >
              <Pencil size={17} aria-hidden="true" />
            </button>
            <button
              aria-label={`Delete ${examination.title}`}
              className="examination-icon-button examination-icon-button--delete"
              disabled={isBusy}
              onClick={() => onDelete(examination.id)}
              type="button"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="examination-card__metadata">
          <span>
            <CalendarDays size={16} aria-hidden="true" />
            {formatExamDate(examination.examDate, true)}
          </span>
          <span>
            <MapPin size={16} aria-hidden="true" />
            {examination.location || 'Location to be announced'}
          </span>
          <span className="examination-card__type">
            {EXAM_TYPE_LABELS[examination.examType] ?? examination.examType}
          </span>
        </div>

        {examination.coverage && (
          <p className="examination-card__description">{examination.coverage}</p>
        )}
        {examination.notes && (
          <p className="examination-card__description">{examination.notes}</p>
        )}

        {confirmDelete && (
          <div className="examination-delete-confirm" role="group" aria-label={`Delete ${examination.title}`}>
            <span>Delete this examination?</span>
            <button disabled={isBusy} onClick={() => onConfirmDelete(examination.id)} type="button">
              Delete
            </button>
            <button disabled={isBusy} onClick={() => onDelete(null)} type="button">
              Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

function ExaminationSection({
  busyId,
  confirmDeleteId,
  emptyMessage,
  examinations,
  onConfirmDelete,
  onDelete,
  onEdit,
  title,
}) {
  return (
    <section className="examination-section" aria-label={title}>
      <div className="examination-section__heading">
        <h2>{title}</h2>
        <span>{examinations.length}</span>
      </div>
      {examinations.length ? (
        <div className="examination-list">
          {examinations.map((examination) => (
            <ExaminationCard
              confirmDelete={confirmDeleteId === examination.id}
              examination={examination}
              isBusy={busyId === examination.id}
              key={examination.id}
              onConfirmDelete={onConfirmDelete}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </div>
      ) : (
        <p className="examination-empty">{emptyMessage}</p>
      )}
    </section>
  )
}

export default function ExaminationsPage() {
  const [subjects, setSubjects] = useState([])
  const [examinations, setExaminations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingExamination, setEditingExamination] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  useEffect(() => {
    let active = true

    Promise.all([apiClient.get('/subjects'), apiClient.get('/examinations')])
      .then(([subjectsRes, examsRes]) => {
        if (!active) return
        setSubjects(subjectsRes.data.data.subjects)
        setExaminations(examsRes.data.data.examinations)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load examinations.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const orderedUpcoming = useMemo(
    () => examinations
      .filter((item) => item.phase === 'upcoming')
      .sort((first, second) => first.examDate.localeCompare(second.examDate)),
    [examinations],
  )

  const orderedPast = useMemo(
    () => examinations
      .filter((item) => item.phase === 'past')
      .sort((first, second) => second.examDate.localeCompare(first.examDate)),
    [examinations],
  )

  const nextExam = orderedUpcoming[0]

  function openCreateModal() {
    setEditingExamination(null)
    setIsModalOpen(true)
  }

  function openEditModal(examination) {
    setEditingExamination(examination)
    setIsModalOpen(true)
  }

  function closeModal() {
    setEditingExamination(null)
    setIsModalOpen(false)
  }

  function handleSaved(savedExamination) {
    setExaminations((current) => {
      const exists = current.some(({ id }) => id === savedExamination.id)
      return exists
        ? current.map((item) => (item.id === savedExamination.id ? savedExamination : item))
        : [...current, savedExamination]
    })
    setConfirmDeleteId(null)
  }

  async function confirmDeleteExamination(examinationId) {
    setBusyId(examinationId)
    setError('')
    try {
      await apiClient.delete(`/examinations/${examinationId}`)
      setExaminations((current) => current.filter(({ id }) => id !== examinationId))
      setConfirmDeleteId(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete examination.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="examinations-page">
      <WorkspaceSidebar activeSection="examinations" />

      <main className="examinations-main">
        <div className="examinations-content">
          <header className="examinations-heading">
            <div>
              <span className="examinations-eyebrow">PREPARE AHEAD</span>
              <h1>Examinations</h1>
              <p>Prepare ahead. Never miss an exam.</p>
            </div>
            <button
              className="memphis-button examinations-add-button"
              disabled={subjects.length === 0}
              onClick={openCreateModal}
              title={subjects.length === 0 ? 'Add a subject first' : undefined}
              type="button"
            >
              <Plus size={19} aria-hidden="true" />
              Add examination
            </button>
          </header>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          {!isLoading && subjects.length === 0 && (
            <p className="api-status api-status--info">
              Add a subject on the Subjects page first so you can schedule exams for it.
            </p>
          )}

          <NextExam examination={nextExam} onEdit={openEditModal} />

          <div className="examination-tabs" role="group" aria-label="Filter examinations">
            {[
              { value: 'all', label: 'All' },
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'past', label: 'Past' },
            ].map(({ value, label }) => (
              <button
                aria-pressed={filter === value}
                className={filter === value
                  ? 'examination-tabs__button examination-tabs__button--active'
                  : 'examination-tabs__button'}
                key={value}
                onClick={() => setFilter(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <p className="examination-empty" role="status">Loading your examinations...</p>
          ) : (
            <>
              {filter !== 'past' && (
                <ExaminationSection
                  busyId={busyId}
                  confirmDeleteId={confirmDeleteId}
                  emptyMessage="No upcoming examinations. Add an exam to get started."
                  examinations={orderedUpcoming}
                  onConfirmDelete={confirmDeleteExamination}
                  onDelete={setConfirmDeleteId}
                  onEdit={openEditModal}
                  title="Upcoming exams"
                />
              )}

              {filter !== 'upcoming' && (
                <ExaminationSection
                  busyId={busyId}
                  confirmDeleteId={confirmDeleteId}
                  emptyMessage="Past examinations will appear here once their scheduled date has passed."
                  examinations={orderedPast}
                  onConfirmDelete={confirmDeleteExamination}
                  onDelete={setConfirmDeleteId}
                  onEdit={openEditModal}
                  title="Past exams"
                />
              )}
            </>
          )}
        </div>
      </main>

      {isModalOpen && (
        <ExaminationModal
          examination={editingExamination}
          onClose={closeModal}
          onSaved={handleSaved}
          subjects={subjects}
        />
      )}

      <span className="visually-hidden" aria-live="polite">
        {orderedUpcoming.length} upcoming exams and {orderedPast.length} past exams.
      </span>
    </div>
  )
}
