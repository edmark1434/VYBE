import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Check,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { SUBJECTS } from '../subjects/subjectData.js'
import ExaminationModal from './ExaminationModal.jsx'
import { INITIAL_EXAMINATIONS } from './examinationData.js'

const DAY_MS = 24 * 60 * 60 * 1000

function getSubject(subjectId) {
  return SUBJECTS.find((subject) => subject.id === subjectId)
}

function toLocalDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function daysUntil(dateValue) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const examDate = toLocalDate(dateValue)
  return Math.round((examDate.getTime() - today.getTime()) / DAY_MS)
}

function formatExamDate(dateValue, timeValue, includeYear = false) {
  const date = toLocalDate(dateValue)
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(date)
  const [hours, minutes] = timeValue.split(':').map(Number)
  const timeLabel = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(2000, 0, 1, hours, minutes))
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

  const subject = getSubject(examination.subjectId)
  const countdown = daysUntil(examination.date)

  return (
    <section className="exam-next" aria-label="Next exam">
      <div className="exam-next__details">
        <span className="examinations-eyebrow">NEXT EXAM</span>
        <h2>{subject?.name ?? examination.title}</h2>
        <p>{examination.type}</p>
        <span className="exam-next__datetime">
          <CalendarDays size={17} aria-hidden="true" />
          {formatExamDate(examination.date, examination.time)}
        </span>
        <span className="exam-next__location">
          <MapPin size={16} aria-hidden="true" />
          {examination.location || 'Location to be announced'}
        </span>
      </div>
      <div className="exam-next__countdown">
        <span>{countdown < 0 ? 'CHECK DATE' : countdown === 0 ? 'EXAM DAY' : 'COUNTDOWN'}</span>
        <strong>{countdown < 0 ? '!' : countdown}</strong>
        <small>{countdown < 0 ? 'date passed' : countdown === 1 ? 'day left' : countdown === 0 ? 'today' : 'days left'}</small>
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
  onComplete,
  onConfirmDelete,
  onDelete,
  onEdit,
}) {
  const subject = getSubject(examination.subjectId)
  const isComplete = examination.status === 'completed'

  return (
    <article className="examination-card">
      <span
        aria-hidden="true"
        className={`examination-card__accent examination-card__accent--${subject?.tone ?? 'yellow'}`}
      />
      <div className="examination-card__main">
        <div className="examination-card__topline">
          <div>
            <p className="examination-card__subject">
              <strong>{subject?.code ?? 'Subject'}</strong>
              <span aria-hidden="true">·</span>
              <span>{subject?.name ?? examination.title}</span>
            </p>
            <h3>{examination.title}</h3>
          </div>
          <div className="examination-card__actions">
            <button
              aria-label={`Edit ${examination.title}`}
              className="examination-icon-button"
              onClick={() => onEdit(examination)}
              type="button"
            >
              <Pencil size={17} aria-hidden="true" />
            </button>
            <button
              aria-label={`Delete ${examination.title}`}
              className="examination-icon-button examination-icon-button--delete"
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
            {formatExamDate(examination.date, examination.time, true)}
          </span>
          <span>
            <MapPin size={16} aria-hidden="true" />
            {examination.location || 'Location to be announced'}
          </span>
          <span className="examination-card__type">{examination.type}</span>
        </div>

        {examination.description && (
          <p className="examination-card__description">{examination.description}</p>
        )}

        {confirmDelete ? (
          <div className="examination-delete-confirm" role="group" aria-label={`Delete ${examination.title}`}>
            <span>Delete this examination?</span>
            <button onClick={() => onConfirmDelete(examination.id)} type="button">Delete</button>
            <button onClick={() => onDelete(null)} type="button">Cancel</button>
          </div>
        ) : (
          <button
            aria-pressed={isComplete}
            className={isComplete ? 'examination-complete examination-complete--done' : 'examination-complete'}
            onClick={() => onComplete(examination)}
            type="button"
          >
            <Check size={16} aria-hidden="true" />
            {isComplete ? 'Reopen' : 'Mark completed'}
          </button>
        )}
      </div>
    </article>
  )
}

function ExaminationSection({
  examinations,
  confirmDeleteId,
  emptyMessage,
  onComplete,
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
              key={examination.id}
              onComplete={onComplete}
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
  const [examinations, setExaminations] = useState(INITIAL_EXAMINATIONS)
  const [filter, setFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingExamination, setEditingExamination] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const orderedUpcoming = useMemo(() => examinations
    .filter((item) => item.status === 'upcoming')
    .sort((first, second) => (
      `${first.date}T${first.time}`.localeCompare(`${second.date}T${second.time}`)
    )), [examinations])

  const orderedCompleted = useMemo(() => examinations
    .filter((item) => item.status === 'completed')
    .sort((first, second) => (
      `${second.date}T${second.time}`.localeCompare(`${first.date}T${first.time}`)
    )), [examinations])

  const nextExam = orderedUpcoming[0]
  const shownUpcoming = filter === 'completed' ? [] : orderedUpcoming
  const shownCompleted = filter === 'upcoming' ? [] : orderedCompleted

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

  function saveExamination(updatedExamination) {
    setExaminations((currentExaminations) => {
      const exists = currentExaminations.some(({ id }) => id === updatedExamination.id)
      return exists
        ? currentExaminations.map((item) => (
          item.id === updatedExamination.id ? updatedExamination : item
        ))
        : [...currentExaminations, updatedExamination]
    })
    closeModal()
    setConfirmDeleteId(null)
  }

  function updateExaminationStatus(examination) {
    const status = examination.status === 'completed' ? 'upcoming' : 'completed'
    setExaminations((currentExaminations) => currentExaminations.map((item) => (
      item.id === examination.id ? { ...item, status } : item
    )))
  }

  function deleteExamination(examinationId) {
    setConfirmDeleteId(examinationId)
  }

  function confirmDeleteExamination(examinationId) {
    setExaminations((currentExaminations) => currentExaminations.filter(({ id }) => id !== examinationId))
    setConfirmDeleteId(null)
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
            <button className="memphis-button examinations-add-button" onClick={openCreateModal} type="button">
              <Plus size={19} aria-hidden="true" />
              Add examination
            </button>
          </header>

          <NextExam examination={nextExam} onEdit={openEditModal} />

          <div className="examination-tabs" role="group" aria-label="Filter examinations">
            {[
              { value: 'all', label: 'All' },
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'completed', label: 'Completed' },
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

          {filter !== 'completed' && (
            <ExaminationSection
              examinations={shownUpcoming}
              confirmDeleteId={confirmDeleteId}
              emptyMessage="No upcoming examinations. Add an exam to get started."
              onComplete={updateExaminationStatus}
              onConfirmDelete={confirmDeleteExamination}
              onDelete={deleteExamination}
              onEdit={openEditModal}
              title="Upcoming exams"
            />
          )}

          {filter !== 'upcoming' && (
            <ExaminationSection
              examinations={shownCompleted}
              confirmDeleteId={confirmDeleteId}
              emptyMessage="Completed examinations will appear here."
              onComplete={updateExaminationStatus}
              onConfirmDelete={confirmDeleteExamination}
              onDelete={deleteExamination}
              onEdit={openEditModal}
              title="Completed exams"
            />
          )}

          <p className="examinations-preview-note">
            Sample exam information. Changes are temporary and won&apos;t be saved after refresh.
          </p>
        </div>
      </main>

      {isModalOpen && (
        <ExaminationModal
          examination={editingExamination}
          onClose={closeModal}
          onSave={saveExamination}
        />
      )}

      <span className="visually-hidden" aria-live="polite">
        {orderedUpcoming.length} upcoming exams and {orderedCompleted.length} completed exams.
      </span>
    </div>
  )
}
