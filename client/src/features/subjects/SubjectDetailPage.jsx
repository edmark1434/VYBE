import { useState } from 'react'
import { ArrowLeft, BookOpen, CalendarDays, Clock3, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { SUBJECTS } from './subjectData.js'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'exams', label: 'Exams' },
  { id: 'resources', label: 'Resources' },
]

function DetailList({ items, metaField }) {
  return (
    <ul className="subject-detail-list">
      {items.map((item) => (
        <li className="subject-detail-list__item" key={item.title}>
          <div>
            <strong>{item.title}</strong>
            <span>{item[metaField]}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

function OverviewPanel({ subject }) {
  return (
    <div className="subject-detail-panel">
      <section className="subject-detail-card subject-detail-card--intro" aria-labelledby="overview-title">
        <span className="subject-detail-eyebrow">COURSE SNAPSHOT</span>
        <h2 id="overview-title">Subject overview</h2>
        <p>{subject.overview}</p>
      </section>

      <div className="subject-detail-grid">
        <section className="subject-detail-card" aria-labelledby="requirements-title">
          <span className="subject-detail-eyebrow">COMING UP</span>
          <h2 id="requirements-title">Upcoming requirements</h2>
          <DetailList items={subject.requirements} metaField="due" />
        </section>

        <section className="subject-detail-card" aria-labelledby="related-title">
          <span className="subject-detail-eyebrow">KEEP MOVING</span>
          <h2 id="related-title">Related assignments</h2>
          <DetailList items={subject.assignments} metaField="due" />
        </section>

        <section className="subject-detail-card subject-detail-card--wide" aria-labelledby="sessions-title">
          <span className="subject-detail-eyebrow">STUDY TOGETHER</span>
          <h2 id="sessions-title">Subject study sessions</h2>
          <ul className="study-session-list">
            {subject.studySessions.map((session) => (
              <li className="study-session-list__item" key={session.title}>
                <BookOpen size={19} aria-hidden="true" />
                <div>
                  <strong>{session.title}</strong>
                  <span><Clock3 size={14} aria-hidden="true" />{session.time}</span>
                </div>
                <span className="study-session-list__place">
                  <MapPin size={14} aria-hidden="true" />
                  {session.place}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function AssignmentsPanel({ subject }) {
  return (
    <section className="subject-detail-card subject-detail-card--tab" aria-labelledby="assignments-title">
      <span className="subject-detail-eyebrow">COURSEWORK</span>
      <h2 id="assignments-title">Related assignments</h2>
      <ul className="subject-assignment-list">
        {subject.assignments.map((assignment) => (
          <li className="subject-assignment-list__item" key={assignment.title}>
            <div>
              <strong>{assignment.title}</strong>
              <span>Due {assignment.due}</span>
            </div>
            <span className="subject-assignment-list__status">{assignment.status}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ExamsPanel({ subject }) {
  return (
    <section className="subject-detail-card subject-exam-card" aria-labelledby="exam-title">
      <span className="subject-detail-eyebrow">MARK YOUR CALENDAR</span>
      <h2 id="exam-title">Upcoming exam</h2>
      <div className="subject-exam-card__event">
        <CalendarDays size={23} aria-hidden="true" />
        <div>
          <strong>{subject.exam.title}</strong>
          <span>{subject.exam.date}</span>
        </div>
      </div>
      <p>{subject.exam.description}</p>
    </section>
  )
}

function ResourcesPanel({ subject }) {
  return (
    <section className="subject-detail-card subject-detail-card--tab" aria-labelledby="resources-title">
      <span className="subject-detail-eyebrow">FOR YOUR NEXT STUDY SESSION</span>
      <h2 id="resources-title">Subject resources</h2>
      <DetailList items={subject.resources} metaField="detail" />
    </section>
  )
}

export default function SubjectDetailPage() {
  const { subjectId } = useParams()
  const [activeTab, setActiveTab] = useState('overview')
  const subject = SUBJECTS.find((item) => item.id === subjectId)

  if (!subject) {
    return (
      <main className="subject-missing">
        <h1>Subject not found</h1>
        <Link to="/subjects">Back to subjects</Link>
      </main>
    )
  }

  return (
    <div className="subject-detail-page">
      <WorkspaceSidebar activeSection="subjects" />

      <main className="subject-detail-main">
        <div className="subject-detail-content">
          <Link className="subject-back-link" to="/subjects">
            <ArrowLeft size={18} aria-hidden="true" />
            Back to subjects
          </Link>

          <header className="subject-detail-header">
            <div className="subject-detail-header__topline">
              <span className="subject-detail-code">{subject.code} · {subject.semester}</span>
              <span className="subject-detail-sample">SAMPLE SUBJECT</span>
            </div>
            <div className="subject-detail-title">
              <div>
                <span className="subject-detail-eyebrow">YOUR COURSE SPACE</span>
                <h1>{subject.name}</h1>
              </div>
              <span className="subject-detail-title__icon" aria-hidden="true">
                <BookOpen size={30} />
              </span>
            </div>
            <div className="subject-detail-facts">
              <div>
                <span>Professor</span>
                <strong>{subject.professor}</strong>
              </div>
              <div>
                <span>Schedule</span>
                <strong><Clock3 size={15} aria-hidden="true" />{subject.schedule}</strong>
              </div>
              <div>
                <span>Room</span>
                <strong><MapPin size={15} aria-hidden="true" />{subject.room}</strong>
              </div>
            </div>
          </header>

          <div className="subject-detail-tabs" role="group" aria-label="Subject sections">
            {tabs.map((tab) => (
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

          {activeTab === 'overview' && <OverviewPanel subject={subject} />}
          {activeTab === 'assignments' && <AssignmentsPanel subject={subject} />}
          {activeTab === 'exams' && <ExamsPanel subject={subject} />}
          {activeTab === 'resources' && <ResourcesPanel subject={subject} />}
        </div>
      </main>
    </div>
  )
}
