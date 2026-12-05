// Local demo store: auth, classes, quizzes, attempts, study sets.
// Demo mode only — accounts live in localStorage, not a real backend.
// A real MERN deployment would move these to MongoDB + JWT; the shapes below
// match the planned models: User, Class, LessonPlan, Quiz, Attempt, StudySet.
export const LS_KEY = 'classtech-ai-v1'
export function uid() { return Math.random().toString(36).slice(2, 9) }
export function makeCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  let s = ''
  for (let i = 0; i < 3; i++) s += letters[Math.floor(Math.random() * letters.length)]
  return s + '-' + (1000 + Math.floor(Math.random() * 9000))
}
export const BOARDS = ['Punjab', 'Sindh', 'Federal', 'KPK', 'Balochistan', 'Cambridge']
export function seed() {
  const quiz = {
    id: 'quiz-photo-1', title: 'Photosynthesis — Class 8 Science', topic: 'Photosynthesis',
    subject: 'Science', classNo: 8, board: 'Punjab', difficulty: 'Mixed',
    mcqCount: 10, marksPerQ: 1, timeLimit: 20, assignedClassId: 'class-8a',
    questions: null, // generated on first open by the local generator
  }
  return {
    users: [
      { id: 'u-teacher', name: 'Demo Teacher', email: 'teacher@demo.pk', password: 'demo123', role: 'teacher', lang: 'en' },
      { id: 'u-student', name: 'Demo Student', email: 'student@demo.pk', password: 'demo123', role: 'student', lang: 'en' },
    ],
    classes: [
      { id: 'class-8a', name: 'Class 8 — Science', code: 'SCI-4821', teacherId: 'u-teacher', students: ['u-student'] },
    ],
    quizzes: [quiz],
    attempts: [],
    studySets: [],
    plans: [],
    sessionUserId: null,
  }
}
export function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) { /* fall through to seed */ }
  const s = seed()
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)) } catch (e) {}
  return s
}
export function saveState(s) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)) } catch (e) {}
}
