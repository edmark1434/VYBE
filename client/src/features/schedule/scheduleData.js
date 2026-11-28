export const SCHEDULE_DAYS = [
  { value: 1, label: 'Monday', short: 'MON' },
  { value: 2, label: 'Tuesday', short: 'TUE' },
  { value: 3, label: 'Wednesday', short: 'WED' },
  { value: 4, label: 'Thursday', short: 'THU' },
  { value: 5, label: 'Friday', short: 'FRI' },
  { value: 6, label: 'Saturday', short: 'SAT' },
]

export const INITIAL_CLASSES = [
  {
    id: 'database-monday',
    subjectId: 'it-301',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:30',
    room: 'Laboratory 2',
  },
  {
    id: 'database-wednesday',
    subjectId: 'it-301',
    dayOfWeek: 3,
    startTime: '08:00',
    endTime: '09:30',
    room: 'Laboratory 2',
  },
  {
    id: 'networking-tuesday',
    subjectId: 'it-302',
    dayOfWeek: 2,
    startTime: '10:00',
    endTime: '11:30',
    room: 'Network Lab 1',
  },
  {
    id: 'networking-thursday',
    subjectId: 'it-302',
    dayOfWeek: 4,
    startTime: '10:00',
    endTime: '11:30',
    room: 'Network Lab 1',
  },
  {
    id: 'web-development-monday',
    subjectId: 'it-303',
    dayOfWeek: 1,
    startTime: '13:00',
    endTime: '14:30',
    room: 'Room 108',
  },
  {
    id: 'web-development-wednesday',
    subjectId: 'it-303',
    dayOfWeek: 3,
    startTime: '13:00',
    endTime: '14:30',
    room: 'Room 108',
  },
]
