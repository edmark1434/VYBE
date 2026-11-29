// Core StudyMate schema: users, subjects, schedules, assignments, examinations,
// focus sessions, assessments, and assessment scores.
//
// Ownership rules enforced by PostgreSQL:
// - subjects and assignments expose UNIQUE (id, user_id) so child tables can use
//   composite foreign keys. A row that stores user_id together with subject_id or
//   assignment_id can therefore only reference a parent owned by the same user.
// - study_sessions keeps history when a subject or assignment is deleted: the
//   single-column foreign key sets the reference to NULL, and the composite
//   ownership key (NO ACTION, checked at the end of the statement) is satisfied
//   because a NULL reference is not checked.

export const up = async (pgm) => {
  pgm.sql(`
    CREATE TABLE users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      full_name VARCHAR(100) NOT NULL CHECK (char_length(btrim(full_name)) > 0),
      email VARCHAR(254) NOT NULL CHECK (email = lower(btrim(email)) AND position('@' IN email) > 1),
      password_hash TEXT NOT NULL,
      avatar_url TEXT,
      daily_focus_goal_minutes INTEGER NOT NULL DEFAULT 150
        CHECK (daily_focus_goal_minutes BETWEEN 1 AND 1440),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT users_email_unique UNIQUE (email)
    );

    CREATE TABLE subjects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      subject_name VARCHAR(120) NOT NULL CHECK (char_length(btrim(subject_name)) > 0),
      subject_code VARCHAR(30) NOT NULL CHECK (char_length(btrim(subject_code)) > 0),
      units NUMERIC(4, 1) CHECK (units > 0 AND units <= 30),
      instructor VARCHAR(120),
      room VARCHAR(80),
      semester VARCHAR(40) NOT NULL CHECK (char_length(btrim(semester)) > 0),
      academic_year VARCHAR(20) NOT NULL CHECK (char_length(btrim(academic_year)) > 0),
      color VARCHAR(20) NOT NULL DEFAULT 'yellow',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT subjects_id_user_unique UNIQUE (id, user_id),
      CONSTRAINT subjects_user_code_term_unique UNIQUE (user_id, subject_code, semester, academic_year)
    );

    CREATE TABLE subject_schedules (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      subject_id UUID NOT NULL REFERENCES subjects (id) ON DELETE CASCADE,
      day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      room VARCHAR(80),
      CONSTRAINT subject_schedules_time_order CHECK (end_time > start_time)
    );

    CREATE INDEX subject_schedules_subject_day_idx
      ON subject_schedules (subject_id, day_of_week, start_time);

    CREATE TABLE assignments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      subject_id UUID NOT NULL,
      title VARCHAR(120) NOT NULL CHECK (char_length(btrim(title)) > 0),
      description TEXT,
      due_date TIMESTAMPTZ,
      priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'in_progress', 'completed')),
      submission_url TEXT,
      completed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT assignments_id_user_unique UNIQUE (id, user_id),
      CONSTRAINT assignments_subject_owner_fk FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects (id, user_id) ON DELETE CASCADE,
      CONSTRAINT assignments_completion_consistency
        CHECK ((status = 'completed') = (completed_at IS NOT NULL))
    );

    CREATE INDEX assignments_user_status_due_idx ON assignments (user_id, status, due_date);
    CREATE INDEX assignments_subject_idx ON assignments (subject_id);

    CREATE TABLE examinations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      subject_id UUID NOT NULL,
      title VARCHAR(120) NOT NULL CHECK (char_length(btrim(title)) > 0),
      exam_type VARCHAR(10) NOT NULL CHECK (exam_type IN ('quiz', 'midterm', 'final')),
      exam_date TIMESTAMPTZ NOT NULL,
      location VARCHAR(120),
      coverage TEXT,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT examinations_subject_owner_fk FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects (id, user_id) ON DELETE CASCADE
    );

    CREATE INDEX examinations_user_date_idx ON examinations (user_id, exam_date);
    CREATE INDEX examinations_subject_idx ON examinations (subject_id);

    CREATE TABLE study_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      subject_id UUID REFERENCES subjects (id) ON DELETE SET NULL,
      assignment_id UUID REFERENCES assignments (id) ON DELETE SET NULL,
      session_type VARCHAR(20) NOT NULL CHECK (session_type IN ('focus', 'short_break', 'long_break')),
      duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 1 AND 240),
      actual_duration_minutes INTEGER CHECK (actual_duration_minutes BETWEEN 0 AND 1440),
      status VARCHAR(20) CHECK (status IN ('completed', 'interrupted')),
      started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      ended_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT study_sessions_subject_owner_fk FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects (id, user_id),
      CONSTRAINT study_sessions_assignment_owner_fk FOREIGN KEY (assignment_id, user_id)
        REFERENCES assignments (id, user_id),
      -- An active session has no status, end time, or actual duration yet.
      CONSTRAINT study_sessions_lifecycle_consistency CHECK (
        (ended_at IS NULL AND status IS NULL AND actual_duration_minutes IS NULL)
        OR (ended_at IS NOT NULL AND status IS NOT NULL AND actual_duration_minutes IS NOT NULL)
      ),
      CONSTRAINT study_sessions_time_order CHECK (ended_at IS NULL OR ended_at >= started_at)
    );

    CREATE INDEX study_sessions_user_started_idx ON study_sessions (user_id, started_at DESC);
    CREATE INDEX study_sessions_subject_idx ON study_sessions (subject_id);
    CREATE INDEX study_sessions_assignment_idx ON study_sessions (assignment_id);
    CREATE UNIQUE INDEX study_sessions_one_active_per_user_idx
      ON study_sessions (user_id) WHERE ended_at IS NULL;

    CREATE TABLE assessments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      subject_id UUID NOT NULL REFERENCES subjects (id) ON DELETE CASCADE,
      title VARCHAR(80) NOT NULL CHECK (char_length(btrim(title)) > 0),
      category VARCHAR(40),
      weight_percentage NUMERIC(5, 2) CHECK (weight_percentage BETWEEN 0 AND 100),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE INDEX assessments_subject_idx ON assessments (subject_id);

    CREATE TABLE assessment_scores (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      assessment_id UUID NOT NULL REFERENCES assessments (id) ON DELETE CASCADE,
      title VARCHAR(120) NOT NULL CHECK (char_length(btrim(title)) > 0),
      score NUMERIC(8, 2) NOT NULL CHECK (score >= 0),
      total_points NUMERIC(8, 2) NOT NULL CHECK (total_points > 0),
      date_received DATE,
      remarks TEXT,
      CONSTRAINT assessment_scores_score_within_total CHECK (score <= total_points)
    );

    CREATE INDEX assessment_scores_assessment_idx ON assessment_scores (assessment_id);
  `)
}

export const down = async (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS assessment_scores;
    DROP TABLE IF EXISTS assessments;
    DROP TABLE IF EXISTS study_sessions;
    DROP TABLE IF EXISTS examinations;
    DROP TABLE IF EXISTS assignments;
    DROP TABLE IF EXISTS subject_schedules;
    DROP TABLE IF EXISTS subjects;
    DROP TABLE IF EXISTS users;
  `)
}
