export const GRADE_SUBJECTS = [
  {
    id: 'it-301',
    code: 'IT 301',
    name: 'Database Management',
    grade: 90,
    tone: 'yellow',
    history: [
      { period: 'Period 1', grade: 82 },
      { period: 'Period 2', grade: 85 },
      { period: 'Period 3', grade: 88 },
      { period: 'Period 4', grade: 90 },
    ],
  },
  {
    id: 'it-302',
    code: 'IT 302',
    name: 'Networking',
    grade: 87,
    tone: 'teal',
    history: [
      { period: 'Period 1', grade: 79 },
      { period: 'Period 2', grade: 83 },
      { period: 'Period 3', grade: 85 },
      { period: 'Period 4', grade: 87 },
    ],
  },
  {
    id: 'it-303',
    code: 'IT 303',
    name: 'Web Development',
    grade: 92,
    tone: 'pink',
    history: [
      { period: 'Period 1', grade: 85 },
      { period: 'Period 2', grade: 88 },
      { period: 'Period 3', grade: 90 },
      { period: 'Period 4', grade: 92 },
    ],
  },
  {
    id: 'it-304',
    code: 'IT 304',
    name: 'Information Assurance',
    grade: 85,
    tone: 'aqua',
    history: [
      { period: 'Period 1', grade: 78 },
      { period: 'Period 2', grade: 81 },
      { period: 'Period 3', grade: 83 },
      { period: 'Period 4', grade: 85 },
    ],
  },
  {
    id: 'ge-201',
    code: 'GE 201',
    name: 'General Education',
    grade: 88.5,
    tone: 'coral',
    history: [
      { period: 'Period 1', grade: 84 },
      { period: 'Period 2', grade: 86 },
      { period: 'Period 3', grade: 87 },
      { period: 'Period 4', grade: 88.5 },
    ],
  },
]

export const INITIAL_GRADE_COMPONENTS = {
  'it-301': [
    { id: 'quizzes', name: 'Quizzes', grade: 85, weight: 20 },
    { id: 'activities', name: 'Activities', grade: 90, weight: 30 },
    { id: 'examinations', name: 'Examinations', grade: 88, weight: 50 },
  ],
  'it-302': [
    { id: 'quizzes', name: 'Quizzes', grade: 88, weight: 20 },
    { id: 'activities', name: 'Activities', grade: 84, weight: 30 },
    { id: 'examinations', name: 'Examinations', grade: 89, weight: 50 },
  ],
  'it-303': [
    { id: 'quizzes', name: 'Quizzes', grade: 92, weight: 20 },
    { id: 'activities', name: 'Activities', grade: 94, weight: 30 },
    { id: 'examinations', name: 'Examinations', grade: 91, weight: 50 },
  ],
  'it-304': [
    { id: 'quizzes', name: 'Quizzes', grade: 84, weight: 20 },
    { id: 'activities', name: 'Activities', grade: 86, weight: 30 },
    { id: 'examinations', name: 'Examinations', grade: 85, weight: 50 },
  ],
  'ge-201': [
    { id: 'quizzes', name: 'Quizzes', grade: 88, weight: 20 },
    { id: 'activities', name: 'Activities', grade: 89, weight: 30 },
    { id: 'examinations', name: 'Examinations', grade: 88, weight: 50 },
  ],
}
