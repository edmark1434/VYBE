import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import bcrypt from 'bcrypt'
import { createTransactionRunner } from '../src/common/utils/transaction.js'
import { createAssignmentsRepository } from '../src/modules/assignments/assignments.repository.js'
import { createAssignmentsService } from '../src/modules/assignments/assignments.service.js'
import { createAuthRepository } from '../src/modules/auth/auth.repository.js'
import { createAuthService, normalizeEmail } from '../src/modules/auth/auth.service.js'
import { loginSchema, registerSchema } from '../src/modules/auth/auth.validation.js'
import { classifyExaminationPhase } from '../src/modules/examinations/examinations.service.js'
import {
  calculateAssessmentPercentage,
  calculateOverallAverage,
  calculateSubjectGrade,
} from '../src/modules/grades/grades.service.js'
import { createSubjectsService } from '../src/modules/subjects/subjects.service.js'

describe('Auth validation and password hashing', () => {
  it('normalizes emails and validates registration payloads', () => {
    const parsed = registerSchema.parse({
      fullName: '  Ada Lovelace  ',
      email: '  Ada@Example.EDU  ',
      password: 'strongpassword123',
    })

    assert.equal(parsed.fullName, 'Ada Lovelace')
    assert.equal(parsed.email, 'ada@example.edu')
    assert.equal(parsed.dailyFocusGoalMinutes, 150)

    const invalid = registerSchema.safeParse({
      fullName: 'Ada',
      email: 'not-an-email',
      password: 'short',
    })
    assert.equal(invalid.success, false)

    const loginParsed = loginSchema.parse({
      email: '  ADA@EXAMPLE.EDU ',
      password: 'strongpassword123',
    })
    assert.equal(loginParsed.email, 'ada@example.edu')
    assert.equal(normalizeEmail(' Test@School.Edu '), 'test@school.edu')
  })

  it('hashes passwords with bcrypt, never returns passwordHash, and signs verifiable JWTs', async () => {
    let storedRecord = null
    const mockAuthRepo = {
      async findByEmail(email) {
        return storedRecord && storedRecord.email === email ? storedRecord : null
      },
      async createUser(input) {
        storedRecord = {
          id: '11111111-1111-4111-8111-111111111111',
          fullName: input.fullName,
          email: input.email,
          passwordHash: input.passwordHash,
          avatarUrl: null,
          dailyFocusGoalMinutes: input.dailyFocusGoalMinutes,
          createdAt: '2026-11-29T00:00:00.000Z',
          updatedAt: '2026-11-29T00:00:00.000Z',
        }
        return storedRecord
      },
    }

    const authService = createAuthService({
      authRepository: mockAuthRepo,
      jwtSecret: 'test-secret-that-is-definitely-at-least-32-characters-long',
      jwtExpiresIn: '1h',
      bcryptRounds: 4,
    })

    const { user, token } = await authService.register({
      fullName: 'Ada Lovelace',
      email: 'ADA@Example.edu',
      password: 'my-secret-password',
    })

    assert.equal(user.email, 'ada@example.edu')
    assert.equal('passwordHash' in user, false)
    assert.notEqual(storedRecord.passwordHash, 'my-secret-password')
    assert.equal(await bcrypt.compare('my-secret-password', storedRecord.passwordHash), true)

    const verified = authService.verifyAccessToken(token)
    assert.equal(verified.userId, user.id)

    await assert.rejects(
      () => authService.login({ email: 'ada@example.edu', password: 'wrong-password' }),
      (error) => error.statusCode === 401,
    )

    const loginResult = await authService.login({
      email: 'ADA@example.edu',
      password: 'my-secret-password',
    })
    assert.equal(loginResult.user.id, user.id)
  })
})

describe('Repository parameterized SQL behavior', () => {
  it('uses parameterized placeholders and never interpolates user input into SQL', async () => {
    const executed = []
    const mockPool = {
      async query(text, params) {
        executed.push({ text, params })
        return { rows: [], rowCount: 0 }
      },
    }

    const authRepo = createAuthRepository(mockPool)
    const maliciousEmail = "attacker@example.com' OR 1=1 --"
    await authRepo.findByEmail(maliciousEmail)

    assert.equal(executed.length, 1)
    assert.equal(executed[0].text.includes(maliciousEmail), false)
    assert.match(executed[0].text, /WHERE email = \$1/)
    assert.deepEqual(executed[0].params, [maliciousEmail])

    const assignmentsRepo = createAssignmentsRepository(mockPool)
    await assignmentsRepo.listByUser('user-123', {
      status: 'pending',
      search: "'; DROP TABLE assignments; --",
    })

    const lastQuery = executed[1]
    assert.equal(lastQuery.text.includes('DROP TABLE'), false)
    assert.match(lastQuery.text, /a\.user_id = \$1/)
    assert.equal(lastQuery.params[0], 'user-123')
    assert.equal(lastQuery.params[1], 'pending')
    assert.equal(lastQuery.params[2], "%'; DROP TABLE assignments; --%")
  })
})

describe('Service business rules', () => {
  it('sets completedAt when completing an assignment and clears it when reopening', async () => {
    let saved = {
      id: 'assign-1',
      userId: 'user-1',
      subjectId: 'subj-1',
      title: 'ERD Project',
      status: 'pending',
      completedAt: null,
    }

    const mockRepo = {
      async findByIdForUser(userId, id) {
        return userId === saved.userId && id === saved.id ? saved : null
      },
      async subjectOwnedByUser() {
        return true
      },
      async update(_userId, _id, fields) {
        saved = { ...saved, ...fields }
        return saved
      },
    }

    const service = createAssignmentsService({ assignmentsRepository: mockRepo })
    const completed = await service.updateAssignment('user-1', 'assign-1', { status: 'completed' })
    assert.equal(completed.status, 'completed')
    assert.ok(typeof completed.completedAt === 'string')

    const reopened = await service.updateAssignment('user-1', 'assign-1', { status: 'pending' })
    assert.equal(reopened.status, 'pending')
    assert.equal(reopened.completedAt, null)
  })

  it('classifies examinations as upcoming or past by exam_date without a completed column', () => {
    const now = new Date('2026-12-01T12:00:00.000Z')
    assert.equal(classifyExaminationPhase('2026-12-02T09:00:00.000Z', now), 'upcoming')
    assert.equal(classifyExaminationPhase('2026-11-30T09:00:00.000Z', now), 'past')
  })

  it('rolls back subject creation if schedule creation fails inside a transaction', async () => {
    const commands = []
    const mockClient = {
      async query(sql) {
        commands.push(sql)
        return { rows: [] }
      },
      release() {
        commands.push('RELEASE')
      },
    }
    const mockPool = {
      async connect() {
        return mockClient
      },
    }

    const runInTransaction = createTransactionRunner(mockPool)
    const mockSubjectsRepo = {
      async create() {
        return { id: 'subj-1', subjectName: 'Database Management' }
      },
      async createSchedules() {
        throw new Error('Schedule insert failed')
      },
    }

    const service = createSubjectsService({
      subjectsRepository: mockSubjectsRepo,
      runInTransaction,
    })

    await assert.rejects(
      () =>
        service.createSubject('user-1', {
          subjectName: 'Database Management',
          subjectCode: 'IT 301',
          semester: '2nd Semester',
          academicYear: '2026-2027',
          schedules: [{ dayOfWeek: 1, startTime: '08:00', endTime: '09:30' }],
        }),
      /Schedule insert failed/,
    )

    assert.deepEqual(commands, ['BEGIN', 'ROLLBACK', 'RELEASE'])
  })

  it('computes assessment percentages, weighted subject grades, and overall averages cleanly', () => {
    assert.equal(calculateAssessmentPercentage([]), null)
    assert.equal(
      calculateAssessmentPercentage([
        { score: 18, totalPoints: 20 },
        { score: 27, totalPoints: 30 },
      ]),
      90,
    )

    const weightedSubjectGrade = calculateSubjectGrade([
      { percentage: 85, weightPercentage: 20 },
      { percentage: 90, weightPercentage: 30 },
      { percentage: 88, weightPercentage: 50 },
    ])
    assert.equal(weightedSubjectGrade, 88)

    const unweightedSubjectGrade = calculateSubjectGrade([
      { percentage: 80, weightPercentage: null },
      { percentage: 90, weightPercentage: null },
    ])
    assert.equal(unweightedSubjectGrade, 85)

    assert.equal(
      calculateOverallAverage([
        { computedGrade: 90 },
        { computedGrade: null },
        { computedGrade: 85 },
      ]),
      87.5,
    )
    assert.equal(calculateOverallAverage([]), null)
  })
})
