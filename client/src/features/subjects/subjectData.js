export const SUBJECTS = [
  {
    id: 'it-301',
    code: 'IT 301',
    name: 'Database Management',
    professor: 'Professor Adams',
    schedule: 'Monday / Wednesday · 9:00 AM',
    room: 'Laboratory 2',
    semester: '2nd Semester',
    tone: 'yellow',
    overview: 'Learn how to model, query, and maintain relational databases for real-world applications.',
    requirements: [
      { title: 'Database schema draft', due: 'Dec 2 · 11:59 PM' },
      { title: 'Normalization worksheet', due: 'Dec 5 · 11:59 PM' },
    ],
    assignments: [
      { title: 'ER diagram and relational mapping', due: 'Dec 2', status: 'In progress' },
      { title: 'SQL query practice', due: 'Dec 5', status: 'Not started' },
    ],
    exam: {
      title: 'Database Management midterm',
      date: 'Dec 12 · 9:00 AM',
      description: 'Review relational modeling, normalization, and SQL fundamentals.',
    },
    resources: [
      { title: 'Lecture notes', detail: 'Chapters 1–4 · PDF' },
      { title: 'SQL practice set', detail: 'Queries and worked examples' },
    ],
    studySessions: [
      { title: 'Database review group', time: 'Monday · 3:30 PM', place: 'Main Library' },
      { title: 'SQL practice hour', time: 'Wednesday · 2:00 PM', place: 'Laboratory 2' },
    ],
  },
  {
    id: 'it-302',
    code: 'IT 302',
    name: 'Computer Networking',
    professor: 'Professor Chen',
    schedule: 'Tuesday / Thursday · 10:30 AM',
    room: 'Network Lab 1',
    semester: '2nd Semester',
    tone: 'teal',
    overview: 'Explore network architecture, protocols, and the systems that connect computers.',
    requirements: [
      { title: 'Network topology sketch', due: 'Dec 3 · 11:59 PM' },
      { title: 'Protocol comparison notes', due: 'Dec 7 · 11:59 PM' },
    ],
    assignments: [
      { title: 'Plan a small office network', due: 'Dec 3', status: 'In progress' },
      { title: 'Compare transport protocols', due: 'Dec 7', status: 'Not started' },
    ],
    exam: {
      title: 'Networking fundamentals exam',
      date: 'Dec 14 · 10:30 AM',
      description: 'Review network layers, addressing, routing, and transport protocols.',
    },
    resources: [
      { title: 'Protocol reference notes', detail: 'Network layers · PDF' },
      { title: 'Subnetting practice', detail: 'Addressing exercises' },
    ],
    studySessions: [
      { title: 'Subnetting practice group', time: 'Tuesday · 2:00 PM', place: 'Network Lab 1' },
      { title: 'Protocol review', time: 'Thursday · 3:00 PM', place: 'Main Library' },
    ],
  },
  {
    id: 'it-303',
    code: 'IT 303',
    name: 'Web Development',
    professor: 'Professor Rivera',
    schedule: 'Monday / Wednesday · 1:00 PM',
    room: 'Room 108',
    semester: '2nd Semester',
    tone: 'pink',
    overview: 'Build accessible, responsive web experiences with modern frontend fundamentals.',
    requirements: [
      { title: 'Responsive page wireframe', due: 'Dec 4 · 11:59 PM' },
      { title: 'Accessibility review', due: 'Dec 8 · 11:59 PM' },
    ],
    assignments: [
      { title: 'Responsive landing page', due: 'Dec 4', status: 'In progress' },
      { title: 'Accessibility checklist', due: 'Dec 8', status: 'Not started' },
    ],
    exam: {
      title: 'Web development practical',
      date: 'Dec 16 · 1:00 PM',
      description: 'Review semantic HTML, responsive CSS, and accessible interactions.',
    },
    resources: [
      { title: 'Frontend course notes', detail: 'HTML and CSS · PDF' },
      { title: 'Accessibility checklist', detail: 'Inclusive interface reference' },
    ],
    studySessions: [
      { title: 'Frontend co-working', time: 'Monday · 3:00 PM', place: 'Room 108' },
      { title: 'Project feedback circle', time: 'Wednesday · 3:30 PM', place: 'Design Studio' },
    ],
  },
]

export const SUBJECT_ACTIVITY = [
  { message: 'New course materials added', subject: 'IT 301 · Database Management', time: 'Yesterday' },
  { message: 'Class schedule updated', subject: 'IT 303 · Web Development', time: '2 days ago' },
]
