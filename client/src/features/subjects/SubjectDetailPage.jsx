import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, CalendarDays, Clock3, MapPin, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import {
  SCHEDULE_DAYS,
  formatSubjectScheduleSummary,
  formatTime12Hour,
} from '../schedule/scheduleData.js'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'exams', label: 'Exams' },
  { id: 'sessions', label: 'Focus sessions' },
]

function formatDateTime(value) {
  if (!value) return 'No due date'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatStatus(status) {
  return {
    pending: 'Pending',
    in_progress: 'In progress',
    completed: 'Completed',
  }[status] ?? status
}

export default function SubjectDetailPage() {
  const { subjectId } = useParams()
  const navigate = useNavigate()
  const [subject, setSubject] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [examinations, setExaminations] = useState([])
  const [sessions, setSessions] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadDetail() {
      setIsLoading(true)
      setError('')
      try {
        const [subjectRes, assignmentsRes, examsRes, sessionsRes] = await Promise.all([
          apiClient.get(`/subjects/${subjectId}`),
          apiClient.get('/assignments', { params: { subjectId } }),
          apiClient.get('/examinations', { params: { subjectId } }),
          apiClient.get('/focus/sessions', { params: { subjectId, limit: 15 } }),
        ])
        if (!active) return
        setSubject(subjectRes.data.data.subject)
        setAssignments(assignmentsRes.data.data.assignments)
        setExaminations(examsRes.data.data.examinations)
        setSessions(sessionsRes.data.data.sessions)
      } catch (requestError) {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load subject details.'))
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadDetail()
    return () => {
      active = false
    }
  }, [subjectId])

  async function handleDeleteSubject() {
    setIsDeleting(true)
    setError('')
    try {
      await apiClient.delete(`/subjects/${subjectId}`)
      navigate('/subjects', { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete subject.'))
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="subject-detail-page">
        <WorkspaceSidebar activeSection="subjects" />
        <main className="subject-detail-main">
          <div className="subject-detail-content">
            <p role="status">Loading subject details...</p>
          </div>
        </main>
      </div>
    )
  }

  if (!subject) {
    return (
      <main className="subject-missing">
        <h1>{error || 'Subject not found'}</h1>
        <Link to="/subjects">Back to subjects</Link>
      </main>
    )
  }

  const pendingAssignments = assignments.filter((item) => item.status !== 'completed')
  const upcomingExams = examinations.filter((item) => item.phase === 'upcoming')

  return (
    <div className="subject-detail-page">
      <WorkspaceSidebar activeSection="subjects" />

      <main className="subject-detail-main">
        <div className="subject-detail-content">
          <Link className="subject-back-link" to="/subjects">
            <ArrowLeft size={18} aria-hidden="true" />
            Back to subjects
          </Link>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          <header className="subject-detail-header">
            <div className="subject-detail-header__topline">
              <span className="subject-detail-code">
                {subject.subjectCode} · {subject.semester} ({subject.academicYear})
              </span>
              {confirmDelete ? (
                <div role="group" aria-label="Confirm subject deletion">
                  <button
                    className="memphis-button"
                    disabled={isDeleting}
                    onClick={handleDeleteSubject}
                    type="button"
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm delete'}
                  </button>{' '}
                  <button
                    className="memphis-button memphis-button--secondary"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  className="memphis-button memphis-button--secondary"
                  onClick={() => setConfirmDelete(true)}
                  type="button"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Delete subject
                </button>
              )}
            </div>
            <div className="subject-detail-title">
              <div>
                <span className="subject-detail-eyebrow">YOUR COURSE SPACE</span>
                <h1>{subject.subjectName}</h1>
              </div>
              <span className="subject-detail-title__icon" aria-hidden="true">
                <BookOpen size={30} />
              </span>
            </div>
            <div className="subject-detail-facts">
              <div>
                <span>Professor</span>
                <strong>{subject.instructor || 'Not set'}</strong>
              </div>
              <div>
                <span>Schedule</span>
                <strong>
                  <Clock3 size={15} aria-hidden="true" />
                  {formatSubjectScheduleSummary(subject.schedules)}
                </strong>
              </div>
              <div>
                <span>Room</span>
                <strong>
                  <MapPin size={15} aria-hidden="true" />
                  {subject.room || 'Not set'}
                </strong>
              </div>
            </div>
          </header>

          <div className="subject-detail-tabs" role="group" aria-label="Subject sections">
            {TABS.map((tab) => (
              <button
                aria-pressed={activeTab === tab.id}
                className="subject-detail-tabs__item"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="subject-detail-panel">
              <div className="subject-detail-grid">
                <section className="subject-detail-card" aria-labelledby="meetings-title">
                  <span className="subject-detail-eyebrow">CLASS MEETINGS</span>
                  <h2 id="meetings-title">Weekly schedule</h2>
                  {subject.schedules.length > 0 ? (
                    <ul className="subject-detail-list">
                      {subject.schedules.map((meeting) => {
                        const dayLabel =
                          SCHEDULE_DAYS.find((day) => day.value === meeting.dayOfWeek)?.label
                          ?? `Day ${meeting.dayOfWeek}`
                        return (
                          <li className="subject-detail-list__item" key={meeting.id}>
                            <div>
                              <strong>{dayLabel}</strong>
                              <span>
                                {formatTime12Hour(meeting.startTime)} – {formatTime12Hour(meeting.endTime)}
                                {meeting.room ? ` · ${meeting.room}` : ''}
                              </span>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p>No class meetings added yet.</p>
                  )}
                </section>

                <section className="subject-detail-card" aria-labelledby="requirements-title">
                  <span className="subject-detail-eyebrow">COMING UP</span>
                  <h2 id="requirements-title">Pending assignments ({pendingAssignments.length})</h2>
                  {pendingAssignments.length > 0 ? (
                    <ul className="subject-detail-list">
                      {pendingAssignments.slice(0, 5).map((item) => (
                        <li className="subject-detail-list__item" key={item.id}>
                          <div>
                            <strong>{item.title}</strong>
                            <span>{formatDateTime(item.dueDate)}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No pending assignments for this subject.</p>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'assignments' && (
            <section className="subject-detail-card subject-detail-card--tab" aria-labelledby="assignments-title">
              <span className="subject-detail-eyebrow">COURSEWORK</span>
              <h2 id="assignments-title">Assignments ({assignments.length})</h2>
              {assignments.length > 0 ? (
                <ul className="subject-assignment-list">
                  {assignments.map((assignment) => (
                    <li className="subject-assignment-list__item" key={assignment.id}>
                      <div>
                        <strong>{assignment.title}</strong>
                        <span>Due {formatDateTime(assignment.dueDate)}</span>
                      </div>
                      <span className="subject-assignment-list__status">
                        {formatStatus(assignment.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No assignments recorded for this subject yet.</p>
              )}
            </section>
          )}

          {activeTab === 'exams' && (
            <section className="subject-detail-card subject-exam-card" aria-labelledby="exam-title">
              <span className="subject-detail-eyebrow">MARK YOUR CALENDAR</span>
              <h2 id="exam-title">Examinations ({examinations.length})</h2>
              {upcomingExams.length > 0 ? (
                <ul className="subject-detail-list">
                  {upcomingExams.map((exam) => (
                    <li className="subject-detail-list__item" key={exam.id}>
                      <div>
                        <strong>{exam.title} ({exam.examType})</strong>
                        <span>
                          <CalendarDays size={14} aria-hidden="true" /> {formatDateTime(exam.examDate)}
                          {exam.location ? ` · ${exam.location}` : ''}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No upcoming examinations for this subject.</p>
              )}
            </section>
          )}

          {activeTab === 'sessions' && (
            <section className="subject-detail-card subject-detail-card--tab" aria-labelledby="sessions-title">
              <span className="subject-detail-eyebrow">STUDY HISTORY</span>
              <h2 id="sessions-title">Focus sessions ({sessions.length})</h2>
              {sessions.length > 0 ? (
                <ul className="study-session-list">
                  {sessions.map((session) => (
                    <li className="study-session-list__item" key={session.id}>
                      <BookOpen size={19} aria-hidden="true" />
                      <div>
                        <strong>{session.assignmentTitle || subject.subjectName}</strong>
                        <span>
                          <Clock3 size={14} aria-hidden="true" />
                          {session.actualDurationMinutes} min · {session.status}
                        </span>
                      </div>
                      <span className="study-session-list__place">
                        {formatDateTime(session.endedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No completed focus sessions logged for this subject yet.</p>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
