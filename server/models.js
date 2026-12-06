// ClassTech AI — Mongoose models.
// _id is a String on every model so the frontend's local ids
// (e.g. 'class-8a', 'qz...') map 1:1 to Mongo documents via /api/sync.
const mongoose = require('mongoose')

const stringId = {
  type: String,
  default: () => new mongoose.Types.ObjectId().toHexString(),
}

const userSchema = new mongoose.Schema(
  {
    _id: stringId,
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    // Role is fixed at signup and never changeable (enforced in the routes).
    role: { type: String, enum: ['teacher', 'student'], required: true },
    lang: { type: String, enum: ['en', 'ur'], default: 'en' },
  },
  { timestamps: true }
)

const classSchema = new mongoose.Schema(
  {
    _id: stringId,
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    teacher: { type: String, ref: 'User', required: true },
    students: [{ type: String, ref: 'User' }],
  },
  { timestamps: true }
)

const lessonPlanSchema = new mongoose.Schema(
  {
    _id: stringId,
    title: { type: String, required: true },
    subject: String,
    classNo: Number,
    board: String,
    topic: String,
    intro: String,
    objectives: [String],
    activities: [{ name: String, minutes: Number }],
    materials: [String],
    assessment: String,
    homework: String,
    teacher: { type: String, ref: 'User', required: true },
    // The full Specifications panel the plan was generated from.
    spec: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
)

const questionSchema = new mongoose.Schema(
  {
    q: String,
    // Kept in sync with `q` so the frontend can use either field name.
    question: String,
    options: [String],
    answer: Number,
    explanation: String,
    difficulty: String,
  },
  { _id: true }
)

const quizSchema = new mongoose.Schema(
  {
    _id: stringId,
    title: { type: String, required: true },
    topic: String,
    subject: String,
    classNo: Number,
    board: String,
    difficulty: String,
    mcqCount: Number,
    marksPerQ: { type: Number, default: 1 },
    timeLimit: Number,
    questions: [questionSchema],
    shortQs: mongoose.Schema.Types.Mixed,
    assignedClass: { type: String, ref: 'Class' },
    teacher: { type: String, ref: 'User', required: true },
  },
  { timestamps: true }
)

const attemptSchema = new mongoose.Schema(
  {
    _id: stringId,
    quiz: { type: String, ref: 'Quiz', required: true },
    student: { type: String, ref: 'User', required: true },
    studentName: String,
    answers: mongoose.Schema.Types.Mixed,
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    weakTopic: String,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
)

const studySetSchema = new mongoose.Schema(
  {
    _id: stringId,
    title: String,
    topic: String,
    chapterText: String,
    summary: mongoose.Schema.Types.Mixed,
    keyPoints: [String],
    flashcards: [{ front: String, back: String }],
    questions: mongoose.Schema.Types.Mixed,
    best: { type: Number, default: 0 },
    student: { type: String, ref: 'User', required: true },
  },
  { timestamps: true }
)

module.exports = {
  User: mongoose.model('User', userSchema),
  Class: mongoose.model('Class', classSchema),
  LessonPlan: mongoose.model('LessonPlan', lessonPlanSchema),
  Quiz: mongoose.model('Quiz', quizSchema),
  Attempt: mongoose.model('Attempt', attemptSchema),
  StudySet: mongoose.model('StudySet', studySetSchema),
}
