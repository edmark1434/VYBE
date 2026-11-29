import { useEffect, useMemo, useState } from 'react'
import { BookOpen, Clock3, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'
import { formatSubjectScheduleSummary } from '../schedule/scheduleData.js'
import AddSubjectModal from './AddSubjectModal.jsx'

function SubjectCard({ subject }) {
  return (
    <article className={`subject-card subject-card--${subject.color || 'yellow'}`}>
      <Link
        aria-label={`View ${subject.subjectCode} ${subject.subjectName}`}
        className="subject-card__link"
        to={`/subjects/${subject.id}`}
      >
        <div className="subject-card__topline">
          <span className="subject-card__code">{subject.subjectCode}</span>
          <BookOpen size={22} aria-hidden="true" />
        </div>
        <h2>{subject.subjectName}</h2>
        <div className="subject-card__details">
          <div>
            <span className="subject-card__label">Professor</span>
            <strong>{subject.instructor || 'Instructor not set'}</strong>
          </div>
          <div>
            <span className="subject-card__label">Schedule</span>
            <strong>
              <Clock3 size={15} aria-hidden="true" />
              {formatSubjectScheduleSummary(subject.schedules)}
            </strong>
          </div>
        </div>
        <span className="subject-card__view">View</span>
      </Link>
    </article>
  )
}

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [semester, setSemester] = useState('all')
  const [sortBy, setSortBy] = useState('subjectCode')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  useEffect(() => {
    let active = true

    apiClient
      .get('/subjects')
      .then((response) => {
        if (!active) return
        setSubjects(response.data.data.subjects)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load your subjects.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const semesters = useMemo(
    () => Array.from(new Set(subjects.map((subject) => subject.semester).filter(Boolean))).sort(),
    [subjects],
  )

  const visibleSubjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return subjects
      .filter((subject) => (
        (semester === 'all' || subject.semester === semester)
        && [subject.subjectCode, subject.subjectName, subject.instructor || '']
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      ))
      .sort((first, second) => String(first[sortBy] || '').localeCompare(String(second[sortBy] || '')))
  }, [subjects, query, semester, sortBy])

  function handleCreated(newSubject) {
    setSubjects((current) => [...current, newSubject])
  }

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

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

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
                {semesters.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="subjects-filter">
              <span className="visually-hidden">Sort subjects</span>
              <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
                <option value="subjectCode">Course code</option>
                <option value="subjectName">Subject name</option>
                <option value="instructor">Professor</option>
              </select>
            </label>
          </div>

          <section aria-label="Subject list">
            {isLoading ? (
              <p className="subjects-empty" role="status">Loading your subjects...</p>
            ) : visibleSubjects.length > 0 ? (
              <div className="subjects-grid">
                {visibleSubjects.map((subject) => (
                  <SubjectCard key={subject.id} subject={subject} />
                ))}
              </div>
            ) : subjects.length === 0 ? (
              <p className="subjects-empty">
                No subjects yet. Click &ldquo;Add subject&rdquo; to create your first course.
              </p>
            ) : (
              <p className="subjects-empty">No subjects match your search.</p>
            )}
          </section>
        </div>
      </main>

      {isAddModalOpen && (
        <AddSubjectModal
          onClose={() => setIsAddModalOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  )
}
