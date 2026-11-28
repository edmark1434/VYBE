import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CircleCheck,
  Clock3,
} from 'lucide-react'

const schedule = [
  { time: '09:00', title: 'Biology lecture', place: 'Room 204', color: 'pink' },
  { time: '11:30', title: 'Study group', place: 'Library', color: 'teal' },
  { time: '14:00', title: 'History seminar', place: 'Hall B', color: 'yellow' },
]

export default function DashboardPreview() {
  return (
    <div
      className="dashboard-preview"
      role="img"
      aria-label="Illustrative VYBE dashboard showing today's schedule, upcoming tasks, and course progress"
    >
      <div className="dashboard-preview__topbar">
        <div className="dashboard-preview__traffic" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="dashboard-preview__url">app.vybe.study</span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </div>

      <div className="dashboard-preview__body">
        <aside className="dashboard-preview__sidebar" aria-hidden="true">
          <span className="dashboard-preview__brand-mark">V</span>
          <span className="dashboard-preview__side-icon dashboard-preview__side-icon--active">
            <CalendarDays size={17} />
          </span>
          <span className="dashboard-preview__side-icon">
            <BookOpen size={17} />
          </span>
          <span className="dashboard-preview__side-icon">
            <CircleCheck size={17} />
          </span>
        </aside>

        <div className="dashboard-preview__content" aria-hidden="true">
          <div className="dashboard-preview__welcome">
            <div>
              <span className="dashboard-preview__overline">MONDAY, OCTOBER 14</span>
              <h2>Your week, in rhythm.</h2>
            </div>
            <span className="dashboard-preview__avatar">A</span>
          </div>

          <div className="dashboard-preview__summary">
            <div className="preview-stat preview-stat--pink">
              <span>Assignments</span>
              <strong>04</strong>
              <small>2 due this week</small>
            </div>
            <div className="preview-stat preview-stat--teal">
              <span>Study streak</span>
              <strong>06 days</strong>
              <small>Keep it going</small>
            </div>
          </div>

          <div className="dashboard-preview__schedule">
            <div className="dashboard-preview__section-heading">
              <h3>Today's schedule</h3>
              <span>View week</span>
            </div>
            {schedule.map((item) => (
              <div className="preview-event" key={item.title}>
                <span className="preview-event__time">
                  <Clock3 size={12} />
                  {item.time}
                </span>
                <span className={`preview-event__marker preview-event__marker--${item.color}`} />
                <span className="preview-event__details">
                  <strong>{item.title}</strong>
                  <small>{item.place}</small>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
