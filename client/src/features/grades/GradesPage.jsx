import { useCallback, useEffect, useState } from 'react'
import { BookOpen, Calculator, Plus, Trash2, TrendingUp } from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'

function formatGrade(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  const score = Number(value)
  return Number.isInteger(score) ? String(score) : score.toFixed(1)
}

function SubjectPerformance({
  subjects,
  selectedSubjectId,
  onSelectSubject,
  overallAverage,
  gradedSubjectsCount,
}) {
  return (
    <section className="grade-panel grade-performance" aria-labelledby="grade-performance-title">
      <div className="grade-section-heading">
        <div>
          <span className="grades-eyebrow">YOUR COURSES AT A GLANCE</span>
          <h2 id="grade-performance-title">Subject performance</h2>
        </div>
        <BookOpen size={23} aria-hidden="true" />
      </div>

      {subjects.length > 0 ? (
        <ul className="grade-subject-list">
          {subjects.map((subject) => (
            <li key={subject.id}>
              <button
                aria-pressed={selectedSubjectId === subject.id}
                className={selectedSubjectId === subject.id
                  ? `grade-subject grade-subject--${subject.color || 'yellow'} grade-subject--selected`
                  : `grade-subject grade-subject--${subject.color || 'yellow'}`}
                onClick={() => onSelectSubject(subject.id)}
                type="button"
              >
                <span className="grade-subject__name">
                  <strong>{subject.subjectName}</strong>
                  <span>{subject.subjectCode}</span>
                </span>
                <span className="grade-subject__track" aria-hidden="true">
                  <span style={{ width: `${subject.computedGrade ?? 0}%` }} />
                </span>
                <strong className="grade-subject__score">{formatGrade(subject.computedGrade)}</strong>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="grade-calculator__empty">
          Add subjects first to start tracking assessments and scores.
        </p>
      )}

      <p className="grade-performance__note">
        {gradedSubjectsCount > 0
          ? `Overall average is the unweighted mean of ${gradedSubjectsCount} graded ${gradedSubjectsCount === 1 ? 'subject' : 'subjects'}: ${formatGrade(overallAverage)}.`
          : 'Record at least one assessment score to compute subject and overall averages.'}
      </p>
    </section>
  )
}

function TargetGradeCalculator({
  currentGrade,
  error,
  onCalculate,
  onCurrentGradeChange,
  onRemainingWeightChange,
  onTargetGradeChange,
  remainingWeight,
  result,
  targetGrade,
}) {
  return (
    <section className="grade-panel grade-target" aria-labelledby="grade-target-title">
      <div className="grade-section-heading">
        <div>
          <span className="grades-eyebrow">SET A GOAL</span>
          <h2 id="grade-target-title">Target grade</h2>
        </div>
        <TrendingUp size={23} aria-hidden="true" />
      </div>

      <form className="grade-target__form" onSubmit={onCalculate}>
        <label className="grade-input-field">
          <span>Current grade on completed work (%)</span>
          <input
            max="100"
            min="0"
            onChange={(event) => onCurrentGradeChange(event.target.value)}
            required
            step="0.1"
            type="number"
            value={currentGrade}
          />
        </label>
        <label className="grade-input-field">
          <span>Target final grade (%)</span>
          <input
            max="100"
            min="0"
            onChange={(event) => onTargetGradeChange(event.target.value)}
            required
            step="0.1"
            type="number"
            value={targetGrade}
          />
        </label>
        <label className="grade-input-field">
          <span>Course weight remaining (%)</span>
          <input
            max="100"
            min="0"
            onChange={(event) => onRemainingWeightChange(event.target.value)}
            required
            step="0.1"
            type="number"
            value={remainingWeight}
          />
        </label>
        <p className="grade-target__hint">
          Estimates the score needed on remaining work to reach your target.
        </p>
        {error && <p className="grade-calculator__error" role="alert">{error}</p>}
        <button className="memphis-button grade-target__button" type="submit">
          Calculate target
        </button>
      </form>

      {result && (
        <p className="grade-target__result" role="status" aria-live="polite">
          {result.kind === 'achieved' && 'Your target is already reached based on the entered current grade.'}
          {result.kind === 'possible' && (
            <>You need <strong>{formatGrade(result.required)}%</strong> on the remaining work to reach {formatGrade(result.target)}%.</>
          )}
          {result.kind === 'impossible' && (
            <>You would need <strong>{formatGrade(result.required)}%</strong> on the remaining work, which is above 100%.</>
          )}
        </p>
      )}
    </section>
  )
}

function ScoreHistoryPanel({ subject, onDeleteScore, isBusy }) {
  if (!subject) {
    return (
      <section className="grade-panel grade-history" aria-labelledby="grade-history-title">
        <div className="grade-section-heading">
          <div>
            <span className="grades-eyebrow">TRACK YOUR PROGRESS</span>
            <h2 id="grade-history-title">Recorded scores</h2>
          </div>
        </div>
        <p className="grade-calculator__empty">Select a subject to see its recorded scores.</p>
      </section>
    )
  }

  const allScores = subject.assessments.flatMap((assessment) =>
    assessment.scores.map((score) => ({
      ...score,
      assessmentTitle: assessment.title,
    })),
  )

  return (
    <section className="grade-panel grade-history" aria-labelledby="grade-history-title">
      <div className="grade-section-heading">
        <div>
          <span className="grades-eyebrow">TRACK YOUR PROGRESS</span>
          <h2 id="grade-history-title">Recorded scores</h2>
        </div>
        <span className={`grade-history__current grade-history__current--${subject.color || 'yellow'}`}>
          {formatGrade(subject.computedGrade)}
        </span>
      </div>

      <p className="grade-history__subject">{subject.subjectCode} · {subject.subjectName}</p>
      {allScores.length > 0 ? (
        <ol className="grade-history__list">
          {allScores.map((item) => (
            <li className="grade-history__item" key={item.id}>
              <span>
                {item.title} ({item.assessmentTitle})
              </span>
              <progress
                aria-label={`${item.title}: ${formatGrade(item.percentage)} percent`}
                max="100"
                value={item.percentage}
              />
              <strong>
                {item.score}/{item.totalPoints} ({formatGrade(item.percentage)}%)
              </strong>
              <button
                aria-label={`Delete score ${item.title}`}
                className="grade-category__remove"
                disabled={isBusy}
                onClick={() => onDeleteScore(item.id)}
                type="button"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="grade-calculator__empty">No scores logged for this subject yet.</p>
      )}
    </section>
  )
}

export default function GradesPage() {
  const [summary, setSummary] = useState({
    overallAverage: null,
    gradedSubjectsCount: 0,
    totalSubjectsCount: 0,
    subjects: [],
  })
  const [selectedSubjectId, setSelectedSubjectId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  // New assessment form
  const [newAssessmentTitle, setNewAssessmentTitle] = useState('')
  const [newAssessmentCategory, setNewAssessmentCategory] = useState('quiz')
  const [newAssessmentWeight, setNewAssessmentWeight] = useState('20')

  // New score form
  const [scoreAssessmentId, setScoreAssessmentId] = useState('')
  const [scoreTitle, setScoreTitle] = useState('')
  const [scoreValue, setScoreValue] = useState('')
  const [scoreTotalPoints, setScoreTotalPoints] = useState('100')
  const [scoreDate, setScoreDate] = useState('')

  // Target grade calculator
  const [currentGrade, setCurrentGrade] = useState('')
  const [targetGrade, setTargetGrade] = useState('90')
  const [remainingWeight, setRemainingWeight] = useState('30')
  const [targetResult, setTargetResult] = useState(null)
  const [targetError, setTargetError] = useState('')

  const loadSummary = useCallback(async (preferredSubjectId) => {
    setIsLoading(true)
    setError('')
    try {
      const response = await apiClient.get('/grades/summary')
      const nextSummary = response.data.data
      setSummary(nextSummary)

      const nextSubjectId =
        preferredSubjectId && nextSummary.subjects.some((s) => s.id === preferredSubjectId)
          ? preferredSubjectId
          : nextSummary.subjects[0]?.id ?? ''

      setSelectedSubjectId(nextSubjectId)
      const activeSubject = nextSummary.subjects.find((s) => s.id === nextSubjectId)
      setScoreAssessmentId(activeSubject?.assessments[0]?.id ?? '')
      if (activeSubject?.computedGrade !== null && activeSubject?.computedGrade !== undefined) {
        setCurrentGrade(String(activeSubject.computedGrade))
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load grade summary.'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    apiClient
      .get('/grades/summary')
      .then((response) => {
        if (!active) return
        const nextSummary = response.data.data
        setSummary(nextSummary)
        const firstSubject = nextSummary.subjects[0]
        setSelectedSubjectId(firstSubject?.id ?? '')
        setScoreAssessmentId(firstSubject?.assessments[0]?.id ?? '')
        if (firstSubject?.computedGrade !== null && firstSubject?.computedGrade !== undefined) {
          setCurrentGrade(String(firstSubject.computedGrade))
        }
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(getApiErrorMessage(requestError, 'Could not load grade summary.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectedSubject = summary.subjects.find(({ id }) => id === selectedSubjectId) ?? null

  function selectSubject(subjectId) {
    setSelectedSubjectId(subjectId)
    const subject = summary.subjects.find(({ id }) => id === subjectId)
    setScoreAssessmentId(subject?.assessments[0]?.id ?? '')
    setCurrentGrade(
      subject?.computedGrade !== null && subject?.computedGrade !== undefined
        ? String(subject.computedGrade)
        : '',
    )
    setTargetResult(null)
    setTargetError('')
  }

  async function handleAddAssessment(event) {
    event.preventDefault()
    if (!selectedSubject) return
    setIsBusy(true)
    setError('')
    try {
      await apiClient.post('/grades/assessments', {
        subjectId: selectedSubject.id,
        title: newAssessmentTitle.trim(),
        category: newAssessmentCategory,
        weightPercentage: newAssessmentWeight === '' ? null : Number(newAssessmentWeight),
      })
      setNewAssessmentTitle('')
      await loadSummary(selectedSubject.id)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not add assessment category.'))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleDeleteAssessment(assessmentId) {
    if (!selectedSubject) return
    setIsBusy(true)
    setError('')
    try {
      await apiClient.delete(`/grades/assessments/${assessmentId}`)
      await loadSummary(selectedSubject.id)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete assessment category.'))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleAddScore(event) {
    event.preventDefault()
    if (!scoreAssessmentId) return
    setIsBusy(true)
    setError('')
    try {
      await apiClient.post(`/grades/assessments/${scoreAssessmentId}/scores`, {
        title: scoreTitle.trim(),
        score: Number(scoreValue),
        totalPoints: Number(scoreTotalPoints),
        dateReceived: scoreDate || null,
      })
      setScoreTitle('')
      setScoreValue('')
      await loadSummary(selectedSubject?.id)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not add score.'))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleDeleteScore(scoreId) {
    setIsBusy(true)
    setError('')
    try {
      await apiClient.delete(`/grades/scores/${scoreId}`)
      await loadSummary(selectedSubject?.id)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete score.'))
    } finally {
      setIsBusy(false)
    }
  }

  function calculateTarget(event) {
    event.preventDefault()
    const current = Number(currentGrade)
    const target = Number(targetGrade)
    const remaining = Number(remainingWeight)

    if (remaining <= 0) {
      setTargetError('Course weight remaining must be greater than 0%.')
      setTargetResult(null)
      return
    }

    const required = (target - current * (1 - remaining / 100)) / (remaining / 100)
    const roundedRequired = Math.round(required * 10) / 10

    setTargetError('')
    setTargetResult({
      kind: roundedRequired <= 0 ? 'achieved' : roundedRequired > 100 ? 'impossible' : 'possible',
      required: roundedRequired,
      target,
    })
  }

  function changeTargetInput(setter, value) {
    setter(value)
    setTargetResult(null)
    setTargetError('')
  }

  return (
    <div className="grades-page">
      <WorkspaceSidebar activeSection="grades" />

      <main className="grades-main">
        <div className="grades-content">
          <header className="grades-heading">
            <div>
              <span className="grades-eyebrow">MAKE SENSE OF YOUR PROGRESS</span>
              <h1>My grades</h1>
              <p>Understand your academic performance.</p>
            </div>
          </header>

          {error && (
            <p className="api-status api-status--error" role="alert">
              {error}
            </p>
          )}

          <section className="grades-summary" aria-label="Grade overview">
            <article className="grades-summary-card grades-summary-card--pink">
              <span>Overall average</span>
              <strong>{formatGrade(summary.overallAverage)}</strong>
              <small>across graded subjects</small>
            </article>
            <article className="grades-summary-card grades-summary-card--teal">
              <span>Subjects tracked</span>
              <strong>{summary.gradedSubjectsCount} / {summary.totalSubjectsCount}</strong>
              <small>with recorded scores</small>
            </article>
          </section>

          {isLoading ? (
            <p className="grade-calculator__empty" role="status">Loading your grades...</p>
          ) : (
            <>
              <SubjectPerformance
                gradedSubjectsCount={summary.gradedSubjectsCount}
                onSelectSubject={selectSubject}
                overallAverage={summary.overallAverage}
                selectedSubjectId={selectedSubjectId}
                subjects={summary.subjects}
              />

              {selectedSubject && (
                <section className="grade-panel grade-calculator" aria-labelledby="grade-assessments-title">
                  <div className="grade-section-heading">
                    <div>
                      <span className="grades-eyebrow">COURSE BREAKDOWN</span>
                      <h2 id="grade-assessments-title">Assessments &amp; scores</h2>
                    </div>
                    <Calculator size={23} aria-hidden="true" />
                  </div>

                  <label className="grade-subject-select">
                    <span>Select subject</span>
                    <select
                      onChange={(event) => selectSubject(event.target.value)}
                      value={selectedSubject.id}
                    >
                      {summary.subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.subjectCode} — {subject.subjectName}
                        </option>
                      ))}
                    </select>
                  </label>

                  {selectedSubject.assessments.length > 0 ? (
                    <div className="grade-category-list">
                      {selectedSubject.assessments.map((assessment) => (
                        <div className="grade-category" key={assessment.id}>
                          <strong>
                            {assessment.title}
                            {assessment.category ? ` (${assessment.category})` : ''}
                          </strong>
                          <span>Average: {formatGrade(assessment.percentage)}%</span>
                          <span>Weight: {assessment.weightPercentage ?? 0}%</span>
                          <button
                            aria-label={`Remove ${assessment.title}`}
                            className="grade-category__remove"
                            disabled={isBusy}
                            onClick={() => void handleDeleteAssessment(assessment.id)}
                            type="button"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="grade-calculator__empty">
                      No assessment categories yet for {selectedSubject.subjectCode}. Add one below.
                    </p>
                  )}

                  <div className="grade-calculator__footer">
                    <span className={selectedSubject.totalWeight === 100
                      ? 'grade-total-weight grade-total-weight--balanced'
                      : 'grade-total-weight'}
                    >
                      Total weight: {formatGrade(selectedSubject.totalWeight)}%
                    </span>
                    <strong>Subject grade: {formatGrade(selectedSubject.computedGrade)}</strong>
                  </div>

                  <form className="grade-target__form" onSubmit={handleAddAssessment}>
                    <h3>Add assessment category</h3>
                    <label className="grade-input-field">
                      <span>Title</span>
                      <input
                        maxLength={80}
                        onChange={(event) => setNewAssessmentTitle(event.target.value)}
                        placeholder="e.g. Quizzes"
                        required
                        value={newAssessmentTitle}
                      />
                    </label>
                    <label className="grade-input-field">
                      <span>Category</span>
                      <select
                        onChange={(event) => setNewAssessmentCategory(event.target.value)}
                        value={newAssessmentCategory}
                      >
                        <option value="quiz">Quiz</option>
                        <option value="project">Project</option>
                        <option value="exam">Exam</option>
                        <option value="activity">Activity</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label className="grade-input-field">
                      <span>Weight (%)</span>
                      <input
                        max="100"
                        min="0"
                        onChange={(event) => setNewAssessmentWeight(event.target.value)}
                        step="0.5"
                        type="number"
                        value={newAssessmentWeight}
                      />
                    </label>
                    <button className="memphis-button" disabled={isBusy} type="submit">
                      <Plus size={16} aria-hidden="true" />
                      Add assessment
                    </button>
                  </form>

                  {selectedSubject.assessments.length > 0 && (
                    <form className="grade-target__form" onSubmit={handleAddScore}>
                      <h3>Log a score</h3>
                      <label className="grade-input-field">
                        <span>Assessment</span>
                        <select
                          onChange={(event) => setScoreAssessmentId(event.target.value)}
                          required
                          value={scoreAssessmentId}
                        >
                          {selectedSubject.assessments.map((assessment) => (
                            <option key={assessment.id} value={assessment.id}>
                              {assessment.title}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grade-input-field">
                        <span>Item title</span>
                        <input
                          maxLength={120}
                          onChange={(event) => setScoreTitle(event.target.value)}
                          placeholder="e.g. Quiz 1"
                          required
                          value={scoreTitle}
                        />
                      </label>
                      <label className="grade-input-field">
                        <span>Score</span>
                        <input
                          min="0"
                          onChange={(event) => setScoreValue(event.target.value)}
                          required
                          step="0.1"
                          type="number"
                          value={scoreValue}
                        />
                      </label>
                      <label className="grade-input-field">
                        <span>Total points</span>
                        <input
                          min="0.1"
                          onChange={(event) => setScoreTotalPoints(event.target.value)}
                          required
                          step="0.1"
                          type="number"
                          value={scoreTotalPoints}
                        />
                      </label>
                      <label className="grade-input-field">
                        <span>Date received (optional)</span>
                        <input
                          onChange={(event) => setScoreDate(event.target.value)}
                          type="date"
                          value={scoreDate}
                        />
                      </label>
                      <button className="memphis-button" disabled={isBusy} type="submit">
                        <Plus size={16} aria-hidden="true" />
                        Add score
                      </button>
                    </form>
                  )}
                </section>
              )}

              <div className="grades-lower-grid">
                <TargetGradeCalculator
                  currentGrade={currentGrade}
                  error={targetError}
                  onCalculate={calculateTarget}
                  onCurrentGradeChange={(value) => changeTargetInput(setCurrentGrade, value)}
                  onRemainingWeightChange={(value) => changeTargetInput(setRemainingWeight, value)}
                  onTargetGradeChange={(value) => changeTargetInput(setTargetGrade, value)}
                  remainingWeight={remainingWeight}
                  result={targetResult}
                  targetGrade={targetGrade}
                />
                <ScoreHistoryPanel
                  isBusy={isBusy}
                  onDeleteScore={handleDeleteScore}
                  subject={selectedSubject}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
