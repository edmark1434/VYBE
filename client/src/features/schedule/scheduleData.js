export const SCHEDULE_DAYS = [
  { value: 1, label: 'Monday', short: 'MON', code: 'M' },
  { value: 2, label: 'Tuesday', short: 'TUE', code: 'T' },
  { value: 3, label: 'Wednesday', short: 'WED', code: 'W' },
  { value: 4, label: 'Thursday', short: 'THU', code: 'TH' },
  { value: 5, label: 'Friday', short: 'FRI', code: 'F' },
  { value: 6, label: 'Saturday', short: 'SAT', code: 'S' },
  { value: 7, label: 'Sunday', short: 'SUN', code: 'SU' },
]

export const WEEKDAY_SCHEDULE_DAYS = SCHEDULE_DAYS.slice(0, 6)

export function formatTime12Hour(time) {
  if (!time) return ''
  const [hours, minutes] = time.split(':').map(Number)
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(2000, 0, 1, hours, minutes))
}

export function formatSubjectScheduleSummary(schedules = []) {
  if (!schedules.length) return 'No schedule set'

  const grouped = new Map()
  for (const meeting of schedules) {
    const key = `${meeting.startTime}-${meeting.endTime}`
    const dayInfo = SCHEDULE_DAYS.find((day) => day.value === meeting.dayOfWeek)
    const label = dayInfo?.label ?? `Day ${meeting.dayOfWeek}`
    const list = grouped.get(key) ?? []
    list.push(label)
    grouped.set(key, list)
  }

  return Array.from(grouped.entries())
    .map(([range, dayLabels]) => {
      const [start] = range.split('-')
      return `${dayLabels.join(' / ')} · ${formatTime12Hour(start)}`
    })
    .join('; ')
}
