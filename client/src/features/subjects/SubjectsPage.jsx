import { useMemo, useState } from 'react'
import { BookOpen, CalendarDays, Clock3, FileText, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import AddSubjectModal from './AddSubjectModal.jsx'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { SUBJECTS, SUBJECT_ACTIVITY } from './subjectData.js'

function SubjectCard({ subject }) {
  return (
    <article className={`subject-card subject-card--${subject.tone}`}>
      <Link
        aria-label={`View ${subject.code} ${subject.name}`}
        className="subject-card__link"
        to={`/subjects/${subject.id}`}
      >
        <div className="subject-card__topline">
          <span className="subject-card__code">{subject.code}</span>
          <BookOpen size={22} aria-hidden="true" />
        </div>
        <h2>{subject.name}</h2>
        <div className="subject-card__details">
          <div>
            <span className="subject-card__label">Professor</span>
            <strong>{subject.professor}</strong>
          </div>
          <div>
            <span className="subject-card__label">Schedule</span>
            <strong><Clock3 size={15} aria-hidden="true" />{subject.schedule}</strong>
          </div>
        </div>
        <span className="subject-card__view">View</span>
      </Link>
    </article>
  )
}

function RecentActivity() {
  return (
    <section className="subject-activity" aria-labelledby="activity-title">
      <div className="subject-activity__heading">
        <div>
          <span className="subjects-eyebrow">YOUR COURSES AT A GLANCE</span>
          <h2 id="activity-title">Recent subject activity</h2>
        </div>
        <span className="subject-sample-tag">SAMPLE</span>
      </div>
      <ul className="subject-activity__list">
        {SUBJECT_ACTIVITY.map(({ message, subject, time }, index) => (
          <li className="subject-activity__item" key={message}>
            <span className="subject-activity__icon">
              {index === 0
                ? <FileText size={18} aria-hidden="true" />
                : <CalendarDays size={18} aria-hidden="true" />}
            </span>
            <div className="subject-activity__copy">
              <strong>{message}</strong>
              <span>{subject}</span>
            </div>
            <time>{time}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function SubjectsPage() {
  const [query, setQuery] = useState('')
  const [semester, setSemester] = useState('all')
  const [sortBy, setSortBy] = useState('code')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const visibleSubjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return SUBJECTS
      .filter((subject) => (
        (semester === 'all' || subject.semester === semester)
        && [subject.code, subject.name, subject.professor]
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      ))
      .sort((first, second) => first[sortBy].localeCompare(second[sortBy]))
  }, [query, semester, sortBy])

  return (
    <div className="subjects-page">
      <WorkspaceSidebar activeSection="subjects" />

      <main className="subjects-main">
        <div className="subjects-content">
          <header className="subjects-heading">
            <div>
              <span className="subjects-eyebrow">YOUR LEARNING LINEUP</span>
              <h1>My subjects</h1>
              <p>Manage your academic courses.</p>
            </div>
            <button
              className="memphis-button subjects-add-button"
              onClick={() => setIsAddModalOpen(true)}
              type="button"
            >
              <Plus size={19} aria-hidden="true" />
              Add subject
            </button>
          </header>

          <p className="subjects-preview-note" id="subjects-preview-note">
            Sample course information. Add and view actions aren&apos;t connected yet.
          </p>

          <div className="subjects-toolbar">
            <label className="subjects-search">
              <Search size={18} aria-hidden="true" />
              <span className="visually-hidden">Search subjects</span>
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search subjects..."
                type="search"
                value={query}
              />
            </label>

            <label className="subjects-filter">
              <span className="visually-hidden">Filter by semester</span>
              <select onChange={(event) => setSemester(event.target.value)} value={semester}>
                <option value="all">All semesters</option>
                <option value="2nd Semester">2nd Semester</option>
              </select>
            </label>

            <label className="subjects-filter">
              <span className="visually-hidden">Sort subjects</span>
              <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
                <option value="code">Course code</option>
                <option value="name">Subject name</option>
                <option value="professor">Professor</option>
              </select>
            </label>
          </div>

          <section aria-label="Subject list">
            {visibleSubjects.length > 0 ? (
              <div className="subjects-grid">
                {visibleSubjects.map((subject) => (
                  <SubjectCard key={subject.id} subject={subject} />
                ))}
              </div>
            ) : (
              <p className="subjects-empty">No subjects match your search.</p>
            )}
          </section>

          <RecentActivity />
        </div>
      </main>
      {isAddModalOpen && <AddSubjectModal onClose={() => setIsAddModalOpen(false)} />}
    </div>
  )
}
