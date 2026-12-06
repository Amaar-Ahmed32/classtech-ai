// ClassTech AI — server backend (Express + Mongoose + JWT).
// Serves the Vite frontend's data: auth, classes, lesson plans, quizzes
// (with server-side scoring), attempts/results, study sets, chapter-grounded
// tutor stub, and /api/sync (the frontend's localStorage state persisted
// to MongoDB). Runs fine with no database: /api/health reports
// db: 'not connected' instead of crashing.
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { User, Class, LessonPlan, Quiz, Attempt, StudySet } = require('./models')

const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI || ''
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
if (!process.env.JWT_SECRET) {
  console.warn('[warn] JWT_SECRET is not set — using an insecure dev fallback. Set JWT_SECRET in production.')
}

const app = express()

// CORS: one origin or a comma-separated list from CORS_ORIGIN; '*' for dev.
const corsOrigin = (process.env.CORS_ORIGIN || '').trim()
const corsOptions = corsOrigin
  ? { origin: corsOrigin.split(',').map((s) => s.trim()).filter(Boolean), credentials: true }
  : { origin: '*', credentials: false }
app.use(cors(corsOptions))
app.use(express.json({ limit: '1mb' }))

// --- DB: connect in the background; never crash if Mongo is down. ---
if (MONGODB_URI) {
  mongoose
    .connect(MONGODB_URI)
    .then(() => console.log('[db] MongoDB connected'))
    .catch((err) => console.error('[db] MongoDB connection failed (server keeps running):', err.message))
} else {
  console.warn('[warn] MONGODB_URI is not set — running without a database. /api/health will report db: "not connected".')
}
const dbConnected = () => mongoose.connection.readyState === 1
function requireDb(res) {
  if (!dbConnected()) {
    res.status(503).json({ error: 'Database is not connected. Set MONGODB_URI and try again.' })
    return false
  }
  return true
}

// --- Auth helpers ---
function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
}
function publicUser(u) {
  return { id: String(u._id), name: u.name, email: u.email, role: u.role, lang: u.lang || 'en' }
}
async function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Missing Authorization: Bearer <token>' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = await User.findById(payload.id).select('-passwordHash')
    if (!user) return res.status(401).json({ error: 'Account not found' })
    req.user = user
    next()
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Only ${roles.join(' or ')} accounts can do this.` })
    }
    next()
  }
}

// --- Frontend-shape mappers (server fields <-> localStorage shapes) ---
function normQuestions(questions) {
  if (!Array.isArray(questions)) return []
  return questions
    .filter((q) => q && (q.q || q.question))
    .map((q) => {
      const text = q.q || q.question
      return { q: text, question: text, options: q.options || [], answer: q.answer, explanation: q.explanation || '', difficulty: q.difficulty || '' }
    })
}
function toClientQuiz(q, hideAnswers) {
  return {
    id: String(q._id),
    title: q.title,
    topic: q.topic,
    subject: q.subject,
    classNo: q.classNo,
    board: q.board,
    difficulty: q.difficulty,
    mcqCount: q.mcqCount,
    marksPerQ: q.marksPerQ,
    timeLimit: q.timeLimit,
    assignedClassId: q.assignedClass ? String(q.assignedClass) : undefined,
    teacherId: q.teacher ? String(q.teacher) : undefined,
    questions: (q.questions || []).map((qq) => ({
      id: String(qq._id),
      q: qq.q,
      question: qq.q,
      options: qq.options || [],
      ...(hideAnswers ? {} : { answer: qq.answer, explanation: qq.explanation || '' }),
      difficulty: qq.difficulty || '',
    })),
    shortQs: q.shortQs || undefined,
  }
}
function toClientClass(c) {
  return {
    id: String(c._id),
    name: c.name,
    code: c.code,
    teacherId: c.teacher ? String(c.teacher) : undefined,
    students: (c.students || []).map(String),
  }
}
function toClientPlan(p) {
  return {
    id: String(p._id),
    title: p.title,
    subject: p.subject,
    classNo: p.classNo,
    board: p.board,
    topic: p.topic,
    intro: p.intro,
    objectives: p.objectives || [],
    activities: p.activities || [],
    materials: p.materials || [],
    assessment: p.assessment,
    homework: p.homework,
    spec: p.spec,
    teacherId: p.teacher ? String(p.teacher) : undefined,
  }
}
function toClientStudySet(s) {
  return {
    id: String(s._id),
    title: s.title,
    topic: s.topic,
    chapterText: s.chapterText,
    summary: s.summary || [],
    mustRemember: s.keyPoints || [],
    flashcards: s.flashcards || [],
    questions: s.questions || [],
    best: s.best || 0,
    created: s.createdAt ? s.createdAt.toISOString() : undefined,
  }
}
function toClientAttempt(a) {
  return {
    id: String(a._id),
    quizId: String(a.quiz),
    studentId: String(a.student),
    studentName: a.studentName,
    score: a.score,
    total: a.total,
    answers: a.answers,
    weakTopic: a.weakTopic,
    date: a.createdAt ? a.createdAt.toISOString() : undefined,
  }
}
function makeCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  let s = ''
  for (let i = 0; i < 3; i++) s += letters[Math.floor(Math.random() * letters.length)]
  return s + '-' + (1000 + Math.floor(Math.random() * 9000))
}

// --- Health (must answer even when Mongo is down) ---
app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: dbConnected() ? 'connected' : 'not connected' })
})

// --- Auth ---
app.post('/api/auth/register', async (req, res) => {
  if (!requireDb(res)) return
  const { name, email, password, role } = req.body || {}
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required.' })
  if (!['teacher', 'student'].includes(role)) return res.status(400).json({ error: 'Role must be "teacher" or "student".' })
  if (String(password).length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  const em = String(email).trim().toLowerCase()
  if (await User.findOne({ email: em })) {
    return res.status(409).json({ error: 'An account with this email already exists — log in instead.' })
  }
  const user = await User.create({
    name: String(name).trim(),
    email: em,
    passwordHash: await bcrypt.hash(String(password), 10),
    role,
    lang: 'en',
  })
  res.status(201).json({ token: signToken(user), user: publicUser(user) })
})

app.post('/api/auth/login', async (req, res) => {
  if (!requireDb(res)) return
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' })
  const user = await User.findOne({ email: String(email).trim().toLowerCase() })
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
    return res.status(401).json({ error: 'Wrong email or password.' })
  }
  res.json({ token: signToken(user), user: publicUser(user) })
})

// --- Classes ---
app.get('/api/classes', auth, async (req, res) => {
  if (!requireDb(res)) return
  const classes =
    req.user.role === 'teacher'
      ? await Class.find({ teacher: req.user._id })
      : await Class.find({ students: req.user._id })
  res.json(classes.map(toClientClass))
})

app.post('/api/classes', auth, requireRole('teacher'), async (req, res) => {
  if (!requireDb(res)) return
  const { name } = req.body || {}
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Class name is required.' })
  let code = ''
  for (let i = 0; i < 10; i++) {
    const candidate = makeCode()
    if (!(await Class.findOne({ code: candidate }))) { code = candidate; break }
  }
  if (!code) return res.status(500).json({ error: 'Could not generate a unique class code — try again.' })
  const cls = await Class.create({ name: String(name).trim(), code, teacher: req.user._id, students: [] })
  res.status(201).json(toClientClass(cls))
})

app.post('/api/classes/join', auth, requireRole('student'), async (req, res) => {
  if (!requireDb(res)) return
  const { code } = req.body || {}
  if (!code) return res.status(400).json({ error: 'Class code is required.' })
  const cls = await Class.findOne({ code: String(code).trim().toUpperCase() })
  if (!cls) return res.status(404).json({ error: 'No class with that code.' })
  if (!cls.students.map(String).includes(String(req.user._id))) {
    cls.students.push(req.user._id)
    await cls.save()
  }
  res.json(toClientClass(cls))
})

// --- Lesson plans (teacher) ---
app.get('/api/plans', auth, requireRole('teacher'), async (req, res) => {
  if (!requireDb(res)) return
  const plans = await LessonPlan.find({ teacher: req.user._id }).sort({ createdAt: -1 })
  res.json(plans.map(toClientPlan))
})

app.post('/api/plans', auth, requireRole('teacher'), async (req, res) => {
  if (!requireDb(res)) return
  const b = req.body || {}
  if (!b.title) return res.status(400).json({ error: 'Plan title is required.' })
  const plan = await LessonPlan.create({
    title: b.title,
    subject: b.subject,
    classNo: b.classNo,
    board: b.board,
    topic: b.topic,
    intro: b.intro,
    objectives: b.objectives || [],
    activities: b.activities || [],
    materials: b.materials || [],
    assessment: b.assessment,
    homework: b.homework,
    spec: b.spec,
    teacher: req.user._id,
  })
  res.status(201).json(toClientPlan(plan))
})

// --- Quizzes ---
async function loadQuizFor(req, res) {
  const quiz = await Quiz.findById(req.params.id)
  if (!quiz) { res.status(404).json({ error: 'Quiz not found.' }); return null }
  if (req.user.role === 'teacher' && String(quiz.teacher) !== String(req.user._id)) {
    res.status(403).json({ error: 'This quiz belongs to another teacher.' }); return null
  }
  if (req.user.role === 'student') {
    const cls = quiz.assignedClass ? await Class.findById(quiz.assignedClass) : null
    if (!cls || !cls.students.map(String).includes(String(req.user._id))) {
      res.status(403).json({ error: 'This quiz is not assigned to your class.' }); return null
    }
  }
  return quiz
}

app.get('/api/quizzes', auth, async (req, res) => {
  if (!requireDb(res)) return
  let quizzes
  if (req.user.role === 'teacher') {
    quizzes = await Quiz.find({ teacher: req.user._id }).sort({ createdAt: -1 })
    res.json(quizzes.map((q) => toClientQuiz(q, false)))
  } else {
    const myClasses = await Class.find({ students: req.user._id }).select('_id')
    const ids = myClasses.map((c) => String(c._id))
    quizzes = await Quiz.find({ assignedClass: { $in: ids } }).sort({ createdAt: -1 })
    res.json(quizzes.map((q) => toClientQuiz(q, true)))
  }
})

app.post('/api/quizzes', auth, requireRole('teacher'), async (req, res) => {
  if (!requireDb(res)) return
  const b = req.body || {}
  if (!b.title) return res.status(400).json({ error: 'Quiz title is required.' })
  if (b.assignedClassId) {
    const cls = await Class.findById(b.assignedClassId)
    if (!cls) return res.status(404).json({ error: 'Assigned class not found.' })
    if (String(cls.teacher) !== String(req.user._id)) {
      return res.status(403).json({ error: 'That class belongs to another teacher.' })
    }
  }
  const quiz = await Quiz.create({
    title: b.title,
    topic: b.topic,
    subject: b.subject,
    classNo: b.classNo,
    board: b.board,
    difficulty: b.difficulty,
    mcqCount: b.mcqCount || (b.questions ? b.questions.length : 0),
    marksPerQ: b.marksPerQ || 1,
    timeLimit: b.timeLimit,
    questions: normQuestions(b.questions),
    shortQs: b.shortQs,
    assignedClass: b.assignedClassId || b.assignedClass || undefined,
    teacher: req.user._id,
  })
  res.status(201).json(toClientQuiz(quiz, false))
})

app.get('/api/quizzes/:id', auth, async (req, res) => {
  if (!requireDb(res)) return
  const quiz = await loadQuizFor(req, res)
  if (!quiz) return
  res.json(toClientQuiz(quiz, req.user.role === 'student'))
})

// Student submits answers; the SERVER scores them.
app.post('/api/quizzes/:id/submit', auth, requireRole('student'), async (req, res) => {
  if (!requireDb(res)) return
  const quiz = await loadQuizFor(req, res)
  if (!quiz) return
  const raw = (req.body || {}).answers
  const answers = raw == null ? {} : raw
  const selectedFor = (index, qq) => {
    if (Array.isArray(answers)) return answers[index]
    if (answers[String(index)] !== undefined) return answers[String(index)]
    if (answers[String(qq._id)] !== undefined) return answers[String(qq._id)]
    return undefined
  }
  let score = 0
  const perQuestion = (quiz.questions || []).map((qq, index) => {
    const selected = selectedFor(index, qq)
    const correct = selected !== undefined && Number(selected) === Number(qq.answer)
    if (correct) score += 1
    return {
      index,
      question: qq.q,
      selected: selected === undefined ? null : Number(selected),
      correct,
      correctAnswer: qq.answer,
      explanation: qq.explanation || '',
    }
  })
  const total = (quiz.questions || []).length
  const weakTopic = total > 0 && score / total < 0.7 ? quiz.topic || null : null
  const attempt = await Attempt.create({
    quiz: quiz._id,
    student: req.user._id,
    studentName: req.user.name,
    answers,
    score,
    total,
    weakTopic,
  })
  res.json({ score, total, perQuestion, weakTopic, attemptId: String(attempt._id) })
})

// Teacher: per-question % correct + one row per student attempt.
app.get('/api/quizzes/:id/results', auth, requireRole('teacher'), async (req, res) => {
  if (!requireDb(res)) return
  const quiz = await Quiz.findById(req.params.id)
  if (!quiz) return res.status(404).json({ error: 'Quiz not found.' })
  if (String(quiz.teacher) !== String(req.user._id)) {
    return res.status(403).json({ error: 'This quiz belongs to another teacher.' })
  }
  const attempts = await Attempt.find({ quiz: quiz._id }).sort({ createdAt: -1 }).populate('student', 'name email')
  const total = (quiz.questions || []).length
  const perQuestion = (quiz.questions || []).map((qq, index) => {
    const answered = attempts.filter((a) => {
      const ans = a.answers
      if (Array.isArray(ans)) return ans[index] !== undefined
      return ans && (ans[String(index)] !== undefined || ans[String(qq._id)] !== undefined)
    })
    const correct = attempts.filter((a) => {
      const ans = a.answers
      let sel
      if (Array.isArray(ans)) sel = ans[index]
      else if (ans) sel = ans[String(index)] !== undefined ? ans[String(index)] : ans[String(qq._id)]
      return sel !== undefined && Number(sel) === Number(qq.answer)
    }).length
    return {
      index,
      question: qq.q,
      pctCorrect: answered.length ? Math.round((correct / answered.length) * 100) : null,
      answered: answered.length,
    }
  })
  res.json({
    quiz: { id: String(quiz._id), title: quiz.title, total },
    attempts: attempts.length,
    perQuestion,
    students: attempts.map((a) => ({
      attemptId: String(a._id),
      studentId: a.student ? String(a.student._id) : String(a.student),
      name: a.studentName || (a.student && a.student.name) || 'Student',
      email: (a.student && a.student.email) || '',
      score: a.score,
      total: a.total,
      weakTopic: a.weakTopic,
      date: a.createdAt ? a.createdAt.toISOString() : undefined,
    })),
  })
})

// --- Study sets (student) ---
app.get('/api/study-sets', auth, requireRole('student'), async (req, res) => {
  if (!requireDb(res)) return
  const sets = await StudySet.find({ student: req.user._id }).sort({ createdAt: -1 })
  res.json(sets.map(toClientStudySet))
})

app.post('/api/study-sets', auth, requireRole('student'), async (req, res) => {
  if (!requireDb(res)) return
  const b = req.body || {}
  if (!b.topic && !b.title) return res.status(400).json({ error: 'Topic is required.' })
  const set = await StudySet.create({
    title: b.title || `Study set — ${b.topic || ''}`.trim(),
    topic: b.topic,
    chapterText: b.chapterText,
    summary: b.summary || [],
    keyPoints: b.keyPoints || b.mustRemember || [],
    flashcards: (b.flashcards || []).map((f) => ({ front: f.front, back: f.back })),
    questions: b.questions || [],
    best: b.best || 0,
    student: req.user._id,
  })
  res.status(201).json(toClientStudySet(set))
})

// --- Tutor: chapter-grounded answer stub (works with no AI key). ---
const STOPWORDS = new Set(
  'what is are was were the a an of to in on for and or how why when where who which this that it its do does did can could should would please explain tell me about with from by as at be been has have had i you we they he she'.split(' ')
)
function tutorAnswer(chapterText, question) {
  const sentences = String(chapterText)
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10)
  const words = String(question || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
  const scored = sentences.map((s) => {
    const lower = s.toLowerCase()
    const hits = words.filter((w) => lower.includes(w)).length
    return { sentence: s, hits }
  })
  scored.sort((a, b) => b.hits - a.hits)
  const best = scored[0]
  if (!best || best.hits === 0 || words.length === 0) {
    const first = sentences[0] || ''
    return {
      grounded: false,
      answer:
        'I could not find that in your chapter, so I will not guess. Ask me something from the chapter text you pasted.',
      suggestion: first
        ? `Try asking about something in your chapter, for example: "Explain this in simple words: ${first.slice(0, 90)}${first.length > 90 ? '…' : ''}"`
        : 'Paste your chapter text first, then ask a question from it — for example: "What is photosynthesis?"',
      citation: null,
    }
  }
  const supporting = scored[1] && scored[1].hits > 0 ? scored[1].sentence : null
  return {
    grounded: true,
    answer:
      `From your chapter: "${best.sentence}"` +
      (supporting ? `\n\nIt also says: "${supporting}"` : '') +
      '\n\nIn simple words: this is what your chapter says about your question — re-read the sentence above and try explaining it back in your own words.',
    citation: { text: best.sentence, source: 'chapter text' },
    suggestion: null,
  }
}

app.post('/api/tutor', auth, async (req, res) => {
  const { chapterText, question } = req.body || {}
  if (!chapterText || !String(chapterText).trim()) {
    return res.status(400).json({
      error: 'No chapter text supplied. The tutor only answers from your chapter.',
      suggestion:
        'Paste or upload your chapter text first, then ask a question from it — for example: "What is photosynthesis?"',
    })
  }
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Ask a question about the chapter.' })
  }
  res.json(tutorAnswer(chapterText, question))
})

// --- Sync: persist the frontend's localStorage state to MongoDB. ---
app.get('/api/sync', auth, async (req, res) => {
  if (!requireDb(res)) return
  const me = String(req.user._id)
  let classes, quizzes, plans, studySets, attempts
  if (req.user.role === 'teacher') {
    classes = await Class.find({ teacher: me })
    quizzes = await Quiz.find({ teacher: me })
    plans = await LessonPlan.find({ teacher: me })
    const quizIds = quizzes.map((q) => String(q._id))
    attempts = await Attempt.find({ quiz: { $in: quizIds } })
    studySets = []
  } else {
    classes = await Class.find({ students: me })
    const classIds = classes.map((c) => String(c._id))
    quizzes = await Quiz.find({ assignedClass: { $in: classIds } })
    plans = []
    studySets = await StudySet.find({ student: me })
    attempts = await Attempt.find({ student: me })
  }
  res.json({
    classes: classes.map(toClientClass),
    quizzes: quizzes.map((q) => toClientQuiz(q, req.user.role === 'student')),
    plans: plans.map(toClientPlan),
    studySets: studySets.map(toClientStudySet),
    attempts: attempts.map(toClientAttempt),
  })
})

app.post('/api/sync', auth, async (req, res) => {
  if (!requireDb(res)) return
  const b = req.body || {}
  const me = String(req.user._id)
  const saved = { classes: 0, quizzes: 0, plans: 0, studySets: 0, attempts: 0 }

  const upsert = async (Model, id, doc) => {
    if (!id) return false
    await Model.findByIdAndUpdate(id, { $set: doc }, { upsert: true, new: true, setDefaultsOnInsert: true })
    return true
  }

  for (const c of Array.isArray(b.classes) ? b.classes : []) {
    if (req.user.role === 'teacher' && c.teacherId && String(c.teacherId) !== me) continue
    if (
      await upsert(Class, c.id, {
        _id: c.id,
        name: c.name,
        code: c.code ? String(c.code).toUpperCase() : undefined,
        teacher: c.teacherId || me,
        students: c.students || [],
      })
    ) saved.classes += 1
  }
  for (const q of Array.isArray(b.quizzes) ? b.quizzes : []) {
    if (req.user.role === 'teacher' && q.teacherId && String(q.teacherId) !== me) continue
    if (
      await upsert(Quiz, q.id, {
        _id: q.id,
        title: q.title,
        topic: q.topic,
        subject: q.subject,
        classNo: q.classNo,
        board: q.board,
        difficulty: q.difficulty,
        mcqCount: q.mcqCount || (q.questions ? q.questions.length : 0),
        marksPerQ: q.marksPerQ || 1,
        timeLimit: q.timeLimit,
        questions: normQuestions(q.questions),
        shortQs: q.shortQs,
        assignedClass: q.assignedClassId || q.assignedClass || undefined,
        teacher: q.teacherId || me,
      })
    ) saved.quizzes += 1
  }
  for (const p of Array.isArray(b.plans) ? b.plans : []) {
    if (
      await upsert(LessonPlan, p.id, {
        _id: p.id,
        title: p.title,
        subject: p.subject,
        classNo: p.classNo,
        board: p.board,
        topic: p.topic,
        intro: p.intro,
        objectives: p.objectives || [],
        activities: p.activities || [],
        materials: p.materials || [],
        assessment: p.assessment,
        homework: p.homework,
        spec: p.spec,
        teacher: me,
      })
    ) saved.plans += 1
  }
  for (const s of Array.isArray(b.studySets) ? b.studySets : []) {
    if (
      await upsert(StudySet, s.id, {
        _id: s.id,
        title: s.title || `Study set — ${s.topic || ''}`.trim(),
        topic: s.topic,
        chapterText: s.chapterText,
        summary: s.summary || [],
        keyPoints: s.keyPoints || s.mustRemember || [],
        flashcards: (s.flashcards || []).map((f) => ({ front: f.front, back: f.back })),
        questions: s.questions || [],
        best: s.best || 0,
        student: me,
      })
    ) saved.studySets += 1
  }
  for (const a of Array.isArray(b.attempts) ? b.attempts : []) {
    if (
      await upsert(Attempt, a.id, {
        _id: a.id,
        quiz: a.quizId,
        student: a.studentId || me,
        studentName: a.studentName,
        answers: a.answers,
        score: a.score || 0,
        total: a.total || 0,
        weakTopic: a.weakTopic,
        createdAt: a.date ? new Date(a.date) : new Date(),
      })
    ) saved.attempts += 1
  }
  res.json({ ok: true, saved })
})

// --- Fallbacks ---
app.use((req, res) => res.status(404).json({ error: 'Not found' }))
app.use((err, req, res, next) => {
  console.error('[error]', err)
  res.status(500).json({ error: 'Server error. Try again.' })
})

app.listen(PORT, () => {
  console.log(`[server] ClassTech AI API listening on http://localhost:${PORT}`)
  console.log(`[server] Health: http://localhost:${PORT}/api/health (db: ${dbConnected() ? 'connected' : 'not connected'})`)
})
