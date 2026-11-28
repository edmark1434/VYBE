import { useMemo, useState } from 'react'
import { BookOpen, Calculator, Plus, Trash2, TrendingUp } from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { GRADE_SUBJECTS, INITIAL_GRADE_COMPONENTS } from './gradeData.js'

const EMPTY_CATEGORIES = []

function formatGrade(value) {
  const score = Number(value)
  return Number.isInteger(score) ? String(score) : score.toFixed(1)
}

function calculateWeightedGrade(components) {
  const totalWeight = components.reduce((total, item) => total + Number(item.weight || 0), 0)
  if (totalWeight <= 0) return null

  const weightedTotal = components.reduce(
    (total, item) => total + Number(item.grade || 0) * Number(item.weight || 0),
    0,
  )
  return Math.round((weightedTotal / totalWeight) * 10) / 10
}

function SubjectPerformance({ selectedSubjectId, onSelectSubject, overallAverage }) {
  return (
    <section className="grade-panel grade-performance" aria-labelledby="grade-performance-title">
      <div className="grade-section-heading">
        <div>
          <span className="grades-eyebrow">YOUR COURSES AT A GLANCE</span>
          <h2 id="grade-performance-title">Subject performance</h2>
        </div>
        <BookOpen size={23} aria-hidden="true" />
      </div>

      <ul className="grade-subject-list">
        {GRADE_SUBJECTS.map((subject) => (
          <li key={subject.id}>
            <button
              aria-pressed={selectedSubjectId === subject.id}
              className={selectedSubjectId === subject.id
                ? `grade-subject grade-subject--${subject.tone} grade-subject--selected`
                : `grade-subject grade-subject--${subject.tone}`}
              onClick={() => onSelectSubject(subject.id)}
              type="button"
            >
              <span className="grade-subject__name">
                <strong>{subject.name}</strong>
                <span>{subject.code}</span>
              </span>
              <span className="grade-subject__track" aria-hidden="true">
                <span style={{ width: `${subject.grade}%` }} />
              </span>
              <strong className="grade-subject__score">{formatGrade(subject.grade)}</strong>
            </button>
          </li>
        ))}
      </ul>

      <p className="grade-performance__note">
        Overall average is the unweighted mean of {GRADE_SUBJECTS.length} subject grades: {overallAverage}.
      </p>
    </section>
  )
}

function GradeCalculator({
  categories,
  estimatedGrade,
  onAddCategory,
  onCalculate,
  onRemoveCategory,
  onSelectSubject,
  onUpdateCategory,
  selectedSubject,
  totalWeight,
  error,
}) {
  return (
    <section className="grade-panel grade-calculator" aria-labelledby="grade-calculator-title">
      <div className="grade-section-heading">
        <div>
          <span className="grades-eyebrow">PLAN YOUR NEXT STEP</span>
          <h2 id="grade-calculator-title">Grade calculator</h2>
        </div>
        <Calculator size={23} aria-hidden="true" />
      </div>

      <label className="grade-subject-select">
        <span>Select subject</span>
        <select
          onChange={(event) => onSelectSubject(event.target.value)}
          value={selectedSubject.id}
        >
          {GRADE_SUBJECTS.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.code} — {subject.name}
            </option>
          ))}
        </select>
      </label>

      <form className="grade-calculator__form" onSubmit={onCalculate}>
        <div className="grade-calculator__labels" aria-hidden="true">
          <span>Assessment category</span>
          <span>Score (%)</span>
          <span>Weight (%)</span>
          <span />
        </div>

        {categories.length > 0 ? (
          <div className="grade-category-list">
            {categories.map((category) => (
              <div className="grade-category" key={category.id}>
                <label className="visually-hidden" htmlFor={`grade-category-name-${category.id}`}>
                  Assessment category name
                </label>
                <input
                  id={`grade-category-name-${category.id}`}
                  maxLength={60}
                  onChange={(event) => onUpdateCategory(category.id, 'name', event.target.value)}
                  required
                  value={category.name}
                />
                <label className="visually-hidden" htmlFor={`grade-category-score-${category.id}`}>
                  {category.name || 'Assessment'} score percentage
                </label>
                <input
                  id={`grade-category-score-${category.id}`}
                  max="100"
                  min="0"
                  onChange={(event) => onUpdateCategory(
                    category.id,
                    'grade',
                    event.target.value === '' ? '' : Number(event.target.value),
                  )}
                  required
                  step="0.1"
                  type="number"
                  value={category.grade}
                />
                <label className="visually-hidden" htmlFor={`grade-category-weight-${category.id}`}>
                  {category.name || 'Assessment'} weight percentage
                </label>
                <input
                  id={`grade-category-weight-${category.id}`}
                  max="100"
                  min="0"
                  onChange={(event) => onUpdateCategory(
                    category.id,
                    'weight',
                    event.target.value === '' ? '' : Number(event.target.value),
                  )}
                  required
                  step="0.1"
                  type="number"
                  value={category.weight}
                />
                <button
                  aria-label={`Remove ${category.name || 'assessment'} category`}
                  className="grade-category__remove"
                  onClick={() => onRemoveCategory(category.id)}
                  type="button"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="grade-calculator__empty">Add a category to calculate a weighted grade.</p>
        )}

        <div className="grade-calculator__footer">
          <button className="grade-add-category" onClick={onAddCategory} type="button">
            <Plus size={16} aria-hidden="true" />
            Add category
          </button>
          <span className={totalWeight === 100 ? 'grade-total-weight grade-total-weight--balanced' : 'grade-total-weight'}>
            Total weight: {formatGrade(totalWeight)}%
          </span>
        </div>

        <p className="grade-calculator__hint">
          Weights are normalized to their total, so category weights do not have to add up to 100%.
        </p>

        {error && <p className="grade-calculator__error" role="alert">{error}</p>}

        <div className="grade-calculator__submit">
          <button className="memphis-button" type="submit">
            Calculate grade
          </button>
        </div>
      </form>

      <div className="grade-estimate" role="status" aria-live="polite">
        <span>Estimated grade</span>
        <strong>{estimatedGrade === null ? '—' : formatGrade(estimatedGrade)}</strong>
      </div>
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

function PerformanceHistory({ subject }) {
  return (
    <section className="grade-panel grade-history" aria-labelledby="grade-history-title">
      <div className="grade-section-heading">
        <div>
          <span className="grades-eyebrow">TRACK YOUR PROGRESS</span>
          <h2 id="grade-history-title">Performance history</h2>
        </div>
        <span className={`grade-history__current grade-history__current--${subject.tone}`}>
          {formatGrade(subject.grade)}
        </span>
      </div>

      <p className="grade-history__subject">{subject.code} · {subject.name}</p>
      <ol className="grade-history__list">
        {subject.history.map((item) => (
          <li className="grade-history__item" key={item.period}>
            <span>{item.period}</span>
            <progress
              aria-label={`${item.period}: ${formatGrade(item.grade)} percent`}
              max="100"
              value={item.grade}
            />
            <strong>{formatGrade(item.grade)}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function GradesPage() {
  const [selectedSubjectId, setSelectedSubjectId] = useState(GRADE_SUBJECTS[0].id)
  const [gradeComponents, setGradeComponents] = useState(INITIAL_GRADE_COMPONENTS)
  const [estimatedGrade, setEstimatedGrade] = useState(() => (
    calculateWeightedGrade(INITIAL_GRADE_COMPONENTS[GRADE_SUBJECTS[0].id])
  ))
  const [calculationError, setCalculationError] = useState('')
  const [currentGrade, setCurrentGrade] = useState(String(GRADE_SUBJECTS[0].grade))
  const [targetGrade, setTargetGrade] = useState('90')
  const [remainingWeight, setRemainingWeight] = useState('30')
  const [targetResult, setTargetResult] = useState(null)
  const [targetError, setTargetError] = useState('')

  const selectedSubject = GRADE_SUBJECTS.find(({ id }) => id === selectedSubjectId)
  const categories = gradeComponents[selectedSubjectId] ?? EMPTY_CATEGORIES
  const totalWeight = useMemo(
    () => categories.reduce((total, category) => total + Number(category.weight || 0), 0),
    [categories],
  )
  const overallAverage = useMemo(() => (
    GRADE_SUBJECTS.reduce((total, subject) => total + subject.grade, 0) / GRADE_SUBJECTS.length
  ), [])
  const formattedOverallAverage = formatGrade(overallAverage)

  function selectSubject(subjectId) {
    setSelectedSubjectId(subjectId)
    setEstimatedGrade(calculateWeightedGrade(gradeComponents[subjectId] ?? []))
    setCalculationError('')
    setCurrentGrade(String(GRADE_SUBJECTS.find(({ id }) => id === subjectId)?.grade ?? ''))
    setTargetResult(null)
    setTargetError('')
  }

  function updateCategory(categoryId, field, value) {
    setGradeComponents((currentComponents) => ({
      ...currentComponents,
      [selectedSubjectId]: (currentComponents[selectedSubjectId] ?? []).map((category) => (
        category.id === categoryId ? { ...category, [field]: value } : category
      )),
    }))
    setEstimatedGrade(null)
    setCalculationError('')
  }

  function addCategory() {
    setGradeComponents((currentComponents) => ({
      ...currentComponents,
      [selectedSubjectId]: [
        ...(currentComponents[selectedSubjectId] ?? []),
        {
          id: `category-${Date.now()}`,
          name: 'New category',
          grade: 0,
          weight: 0,
        },
      ],
    }))
    setEstimatedGrade(null)
    setCalculationError('')
  }

  function removeCategory(categoryId) {
    setGradeComponents((currentComponents) => ({
      ...currentComponents,
      [selectedSubjectId]: (currentComponents[selectedSubjectId] ?? [])
        .filter((category) => category.id !== categoryId),
    }))
    setEstimatedGrade(null)
    setCalculationError('')
  }

  function calculateGrade(event) {
    event.preventDefault()
    const result = calculateWeightedGrade(categories)

    if (result === null) {
      setCalculationError('Add a non-zero weight before calculating the grade.')
      return
    }

    setCalculationError('')
    setEstimatedGrade(result)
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

          <section className="grades-summary" aria-label="Grade overview">
            <article className="grades-summary-card grades-summary-card--pink">
              <span>Overall average</span>
              <strong>{formattedOverallAverage}</strong>
              <small>across all tracked subjects</small>
            </article>
            <article className="grades-summary-card grades-summary-card--teal">
              <span>Subjects tracked</span>
              <strong>{GRADE_SUBJECTS.length}</strong>
              <small>with grade history</small>
            </article>
          </section>

          <SubjectPerformance
            onSelectSubject={selectSubject}
            overallAverage={formattedOverallAverage}
            selectedSubjectId={selectedSubjectId}
          />

          <GradeCalculator
            categories={categories}
            error={calculationError}
            estimatedGrade={estimatedGrade}
            onAddCategory={addCategory}
            onCalculate={calculateGrade}
            onRemoveCategory={removeCategory}
            onSelectSubject={selectSubject}
            onUpdateCategory={updateCategory}
            selectedSubject={selectedSubject}
            totalWeight={totalWeight}
          />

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
            <PerformanceHistory subject={selectedSubject} />
          </div>

          <p className="grades-preview-note">
            Sample grade data. Calculator changes are temporary and won&apos;t be saved after refresh.
          </p>
        </div>
      </main>
    </div>
  )
}
