import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { after, before, describe, it } from 'node:test'
import pg from 'pg'

const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL

if (!TEST_DATABASE_URL) {
  describe('API integration and ownership isolation (skipped)', () => {
    it('requires TEST_DATABASE_URL to run against a disposable PostgreSQL database', {
      skip: 'Set TEST_DATABASE_URL to run database-backed integration tests.',
    }, () => {})
  })
} else {
  // Set validated env vars before importing app modules.
  process.env.NODE_ENV = 'test'
  process.env.DATABASE_URL = TEST_DATABASE_URL
  process.env.JWT_SECRET = 'integration-test-secret-that-is-at-least-32-characters'
  process.env.JWT_EXPIRES_IN = '1h'
  process.env.CLIENT_URL = 'http://localhost:5173'

  const { createApp } = await import('../src/app.js')
  const { env } = await import('../src/config/env.js')
  const { pool, closePool } = await import('../src/config/database.js')

  let server
  let baseUrl

  function extractCookie(response) {
    const setCookie = response.headers.get('set-cookie')
    if (!setCookie) return ''
    return setCookie.split(';')[0]
  }

  async function apiRequest(path, { method = 'GET', body, cookie, origin } = {}) {
    const headers = {}
    if (body !== undefined) headers['content-type'] = 'application/json'
    if (cookie) headers.cookie = cookie
    if (origin) headers.origin = origin

    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    const json = await response.json()
    return { status: response.status, json, cookie: extractCookie(response) }
  }

  describe('API integration, persistence, and ownership isolation', () => {
    before(async () => {
      // Confirm pg types work and start from a clean test database.
      const checkClient = new pg.Client({ connectionString: TEST_DATABASE_URL })
      await checkClient.connect()
      await checkClient.query(
        'TRUNCATE users, subjects, subject_schedules, assignments, examinations, study_sessions, assessments, assessment_scores RESTART IDENTITY CASCADE',
      )
      await checkClient.end()

      const app = createApp({ pool, env })
      server = createServer(app)
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
      const { port } = server.address()
      baseUrl = `http://127.0.0.1:${port}`
    })

    after(async () => {
      if (server) {
        await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())))
      }
      await closePool()
    })

    it('runs full user lifecycle, CRUD flows, and enforces strict ownership isolation', async () => {
      // 1. Register User A
      const regA = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: {
          fullName: 'Alice Student',
          email: 'Alice@Example.edu',
          password: 'password1234',
        },
      })
      assert.equal(regA.status, 201)
      assert.equal(regA.json.data.user.email, 'alice@example.edu')
      assert.ok(regA.cookie.startsWith('studymate_session='))
      const cookieA = regA.cookie

      // Unauthenticated request fails with 401
      const unauth = await apiRequest('/api/auth/me')
      assert.equal(unauth.status, 401)

      // Cross-origin state-changing request is blocked with 403
      const badOrigin = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        cookie: cookieA,
        origin: 'https://evil.example',
        body: { fullName: 'Hacked' },
      })
      assert.equal(badOrigin.status, 403)

      // Update profile & daily focus goal
      const profileUpdate = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        cookie: cookieA,
        body: { fullName: 'Alice M. Student', dailyFocusGoalMinutes: 180 },
      })
      assert.equal(profileUpdate.status, 200)
      assert.equal(profileUpdate.json.data.user.dailyFocusGoalMinutes, 180)

      // 2. Create Subject with multiple schedules (transaction)
      const subjectRes = await apiRequest('/api/subjects', {
        method: 'POST',
        cookie: cookieA,
        body: {
          subjectName: 'Database Management',
          subjectCode: 'IT 301',
          units: 3,
          instructor: 'Prof. Adams',
          room: 'Lab 2',
          semester: '2nd Semester',
          academicYear: '2026-2027',
          color: 'yellow',
          schedules: [
            { dayOfWeek: 1, startTime: '08:00', endTime: '09:30', room: 'Lab 2' },
            { dayOfWeek: 3, startTime: '08:00', endTime: '09:30', room: 'Lab 2' },
          ],
        },
      })
      assert.equal(subjectRes.status, 201)
      const subjectA = subjectRes.json.data.subject
      assert.equal(subjectA.schedules.length, 2)
      const scheduleA = subjectA.schedules[0]

      // 3. Create Assignment & toggle completion timestamp
      const assignRes = await apiRequest('/api/assignments', {
        method: 'POST',
        cookie: cookieA,
        body: {
          subjectId: subjectA.id,
          title: 'ERD Schema Project',
          description: 'Design normalized tables.',
          dueDate: '2026-12-05T15:00:00.000Z',
          priority: 'high',
          status: 'in_progress',
        },
      })
      assert.equal(assignRes.status, 201)
      const assignmentA = assignRes.json.data.assignment
      assert.equal(assignmentA.completedAt, null)

      const completeRes = await apiRequest(`/api/assignments/${assignmentA.id}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: { status: 'completed' },
      })
      assert.equal(completeRes.status, 200)
      assert.ok(completeRes.json.data.assignment.completedAt)

      // 4. Create Examination (upcoming & past)
      const upcomingExamRes = await apiRequest('/api/examinations', {
        method: 'POST',
        cookie: cookieA,
        body: {
          subjectId: subjectA.id,
          title: 'Database Midterm',
          examType: 'midterm',
          examDate: '2027-01-15T09:00:00.000Z',
          location: 'Room 201',
          coverage: 'ER modeling and SQL',
        },
      })
      assert.equal(upcomingExamRes.status, 201)
      const examA = upcomingExamRes.json.data.examination
      assert.equal(examA.phase, 'upcoming')

      const pastExamRes = await apiRequest('/api/examinations', {
        method: 'POST',
        cookie: cookieA,
        body: {
          subjectId: subjectA.id,
          title: 'Foundations Quiz',
          examType: 'quiz',
          examDate: '2025-10-01T09:00:00.000Z',
        },
      })
      assert.equal(pastExamRes.status, 201)
      assert.equal(pastExamRes.json.data.examination.phase, 'past')

      // 5. Focus session start, complete, and summary
      const startFocus = await apiRequest('/api/focus/sessions', {
        method: 'POST',
        cookie: cookieA,
        body: {
          subjectId: subjectA.id,
          assignmentId: assignmentA.id,
          sessionType: 'focus',
          durationMinutes: 25,
        },
      })
      assert.equal(startFocus.status, 201)
      const sessionA = startFocus.json.data.session
      assert.equal(sessionA.endedAt, null)

      const finishFocus = await apiRequest(`/api/focus/sessions/${sessionA.id}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: { status: 'completed', actualDurationMinutes: 25 },
      })
      assert.equal(finishFocus.status, 200)
      assert.equal(finishFocus.json.data.session.status, 'completed')

      const focusSummary = await apiRequest('/api/focus/summary?timeZone=UTC', {
        cookie: cookieA,
      })
      assert.equal(focusSummary.status, 200)
      assert.equal(focusSummary.json.data.completedSessions, 1)
      assert.equal(focusSummary.json.data.focusedMinutes, 25)
      assert.equal(focusSummary.json.data.dailyFocusGoalMinutes, 180)

      // 6. Assessments, scores, and grade summary
      const assessmentRes = await apiRequest('/api/grades/assessments', {
        method: 'POST',
        cookie: cookieA,
        body: {
          subjectId: subjectA.id,
          title: 'Quizzes',
          category: 'quiz',
          weightPercentage: 40,
        },
      })
      assert.equal(assessmentRes.status, 201)
      const assessmentA = assessmentRes.json.data.assessment

      const scoreRes = await apiRequest(`/api/grades/assessments/${assessmentA.id}/scores`, {
        method: 'POST',
        cookie: cookieA,
        body: {
          title: 'Quiz 1',
          score: 18,
          totalPoints: 20,
          dateReceived: '2026-11-25',
        },
      })
      assert.equal(scoreRes.status, 201)
      const scoreA = scoreRes.json.data.score
      assert.equal(scoreA.percentage, 90)

      const gradeSummary = await apiRequest('/api/grades/summary', { cookie: cookieA })
      assert.equal(gradeSummary.status, 200)
      assert.equal(gradeSummary.json.data.overallAverage, 90)
      assert.equal(gradeSummary.json.data.subjects[0].computedGrade, 90)

      // 7. Register User B and verify complete ownership isolation
      const regB = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: {
          fullName: 'Bob Student',
          email: 'bob@example.edu',
          password: 'password5678',
        },
      })
      assert.equal(regB.status, 201)
      const cookieB = regB.cookie

      // User B sees empty collections
      const bSubjects = await apiRequest('/api/subjects', { cookie: cookieB })
      assert.deepEqual(bSubjects.json.data.subjects, [])

      // User B cannot read, update, or delete User A's records
      assert.equal((await apiRequest(`/api/subjects/${subjectA.id}`, { cookie: cookieB })).status, 404)
      assert.equal(
        (
          await apiRequest(`/api/subjects/${subjectA.id}`, {
            method: 'PATCH',
            cookie: cookieB,
            body: { subjectName: 'Stolen' },
          })
        ).status,
        404,
      )
      assert.equal(
        (await apiRequest(`/api/subjects/${subjectA.id}`, { method: 'DELETE', cookie: cookieB }))
          .status,
        404,
      )
      assert.equal(
        (await apiRequest(`/api/schedules/${scheduleA.id}`, { method: 'DELETE', cookie: cookieB }))
          .status,
        404,
      )
      assert.equal(
        (await apiRequest(`/api/assignments/${assignmentA.id}`, { cookie: cookieB })).status,
        404,
      )
      assert.equal(
        (await apiRequest(`/api/examinations/${examA.id}`, { cookie: cookieB })).status,
        404,
      )
      assert.equal(
        (
          await apiRequest(`/api/grades/assessments/${assessmentA.id}`, {
            method: 'DELETE',
            cookie: cookieB,
          })
        ).status,
        404,
      )
      assert.equal(
        (await apiRequest(`/api/grades/scores/${scoreA.id}`, { method: 'DELETE', cookie: cookieB }))
          .status,
        404,
      )

      // User B cannot attach their own assignment, examination, schedule, focus session, or assessment to User A's subject
      assert.equal(
        (
          await apiRequest('/api/assignments', {
            method: 'POST',
            cookie: cookieB,
            body: { subjectId: subjectA.id, title: 'Cross-user assignment' },
          })
        ).status,
        404,
      )
      assert.equal(
        (
          await apiRequest('/api/examinations', {
            method: 'POST',
            cookie: cookieB,
            body: {
              subjectId: subjectA.id,
              title: 'Cross-user exam',
              examType: 'quiz',
              examDate: '2027-01-15T09:00:00.000Z',
            },
          })
        ).status,
        404,
      )
      assert.equal(
        (
          await apiRequest('/api/schedules', {
            method: 'POST',
            cookie: cookieB,
            body: {
              subjectId: subjectA.id,
              dayOfWeek: 2,
              startTime: '10:00',
              endTime: '11:00',
            },
          })
        ).status,
        404,
      )
      assert.equal(
        (
          await apiRequest('/api/focus/sessions', {
            method: 'POST',
            cookie: cookieB,
            body: {
              subjectId: subjectA.id,
              sessionType: 'focus',
              durationMinutes: 25,
            },
          })
        ).status,
        404,
      )
      assert.equal(
        (
          await apiRequest('/api/grades/assessments', {
            method: 'POST',
            cookie: cookieB,
            body: { subjectId: subjectA.id, title: 'Cross-user assessment' },
          })
        ).status,
        404,
      )
    })
  })
}
