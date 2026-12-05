import React, { useState } from 'react'

const QUIZ = {
  q: 'Which part of the plant makes food using sunlight?',
  topic: 'Photosynthesis · Class 8 Science · Punjab Board',
  options: ['Root', 'Leaf', 'Stem', 'Flower'],
  correct: 1,
  explain: 'Correct — the leaf contains chlorophyll, which traps sunlight for photosynthesis.',
  hint: 'Hint: look for the green part of the plant.',
}

const TUTOR_QA = [
  {
    q: 'What is photosynthesis?',
    a: 'Photosynthesis is the process by which green plants make their own food using sunlight, water and carbon dioxide.',
    cite: 'Chapter: Photosynthesis — Section 1',
  },
  {
    q: 'What does chlorophyll do?',
    a: 'Chlorophyll is the green pigment in leaves. It traps sunlight, which the plant uses to make food.',
    cite: 'Chapter: Photosynthesis — Section 2',
  },
  {
    q: 'Why do plants need sunlight?',
    a: 'Sunlight provides the energy for photosynthesis. Without it, the plant cannot make food and stops growing.',
    cite: 'Chapter: Photosynthesis — Section 2',
  },
]

export default function Landing({ onLogin, onRegister, onDemoLogin }) {
  const [picked, setPicked] = useState(null)
  const [tutorQ, setTutorQ] = useState(null)
  const [tutorInput, setTutorInput] = useState('')
  const [tutorMsg, setTutorMsg] = useState(null)

  const askTutor = (text) => {
    const t = text.trim()
    if (!t) return
    setTutorQ(t)
    const hit = TUTOR_QA.find((x) => t.toLowerCase().includes(x.q.toLowerCase().split(' ').slice(1, 3).join(' ')) || x.q.toLowerCase().includes(t.toLowerCase().replace('?', '')))
    const lower = t.toLowerCase()
    if (lower.includes('photosynthesis') || lower.includes('chlorophyll') || lower.includes('sunlight') || lower.includes('plant') || lower.includes('food')) {
      const match = TUTOR_QA.find((x) => lower.includes('chlorophyll') ? x.q.includes('chlorophyll') : lower.includes('sunlight') ? x.q.includes('sunlight') : x.q.includes('photosynthesis'))
      setTutorMsg({ a: match.a, cite: match.cite })
    } else if (hit) {
      setTutorMsg({ a: hit.a, cite: hit.cite })
    } else {
      setTutorMsg({ a: "That isn't in this chapter. Try: “What is photosynthesis?”", cite: null, refusal: true })
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7]">
      {/* Top nav */}
      <header className="sticky top-0 z-10 bg-white/95 border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <a href="#top" className="font-extrabold text-xl text-[var(--teal-dark)] whitespace-nowrap">ClassTech AI</a>
          <nav className="hidden md:flex gap-5 text-sm font-semibold text-[var(--muted)] ml-4">
            <a href="#how" className="hover:text-[var(--teal-dark)]">How it works</a>
            <a href="#teachers" className="hover:text-[var(--muted)] hover:text-[var(--teal-dark)]">For teachers</a>
            <a href="#students" className="hover:text-[var(--teal-dark)]">For students</a>
            <a href="#demo" className="hover:text-[var(--teal-dark)]">Try the demo</a>
          </nav>
          <div className="ml-auto flex gap-2">
            <button onClick={onLogin} className="min-h-[44px] px-4 rounded-xl border-2 border-[var(--line)] bg-white font-bold text-sm">Log in</button>
            <button onClick={onRegister} className="btn-primary min-h-[44px] px-4 text-sm">Get started</button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-block text-xs font-bold bg-[var(--teal-tint)] text-[var(--teal-dark)] rounded-full px-3 py-1">For Pakistani schools · Class 1–12 · English + Urdu</span>
              <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mt-4">Class + Technology — AI that makes teaching and learning easier.</h1>
              <p className="text-base sm:text-lg text-[var(--muted)] mt-4">
                Teachers generate a full lesson plan and a test paper in minutes — not hours.
                Students get a chapter summary, flashcards, a quiz and a tutor that answers only from the chapter.
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <a href="#demo" className="btn-primary px-6 py-3 inline-flex items-center justify-center">Try the demo</a>
                <button onClick={onRegister} className="min-h-[48px] px-6 rounded-xl border-2 border-[var(--teal)] bg-white font-bold text-[var(--teal-dark)]">Create a free account</button>
              </div>
              <p className="text-sm text-[var(--muted)] mt-4">One login, two dashboards — Teacher and Student. No app to install, works on phone and laptop.</p>
            </div>
            <div className="card p-5">
              <div className="font-bold text-lg">Try it right now — no sign-up needed</div>
              <p className="text-sm text-[var(--muted)] mt-1">Use a demo account, or try the sample quiz and tutor below first.</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="bg-gray-50 rounded-xl p-3"><span className="font-bold">Teacher demo</span><br /><span className="mono">teacher@demo.pk</span> · <span className="mono">demo123</span></div>
                <div className="bg-gray-50 rounded-xl p-3"><span className="font-bold">Student demo</span><br /><span className="mono">student@demo.pk</span> · <span className="mono">demo123</span></div>
                <div className="bg-[var(--amber-tint)] rounded-xl p-3"><span className="font-bold">Demo class code</span><br /><span className="mono">SCI-4821</span> — Class 8, Science</div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <button onClick={() => onDemoLogin('teacher')} className="btn-primary flex-1 min-h-[44px] px-4 text-sm">Log in as Teacher</button>
                <button onClick={() => onDemoLogin('student')} className="btn-primary flex-1 min-h-[44px] px-4 text-sm">Log in as Student</button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="bg-[var(--teal)] text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div><div className="text-2xl font-extrabold">6 boards</div><div className="text-sm opacity-90">Punjab · Sindh · Federal · KPK · Balochistan · Cambridge</div></div>
            <div><div className="text-2xl font-extrabold">Class 1–12</div><div className="text-sm opacity-90">Every class, every subject</div></div>
            <div><div className="text-2xl font-extrabold">English + Urdu</div><div className="text-sm opacity-90">Urdu with right-to-left layout</div></div>
            <div><div className="text-2xl font-extrabold">10–100 MCQs</div><div className="text-sm opacity-90">You choose the paper size</div></div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold">How it works</h2>
          <p className="text-[var(--muted)] mt-2">One story, three steps — from the teacher's desk to the student's phone.</p>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {[
              { n: '1', title: 'Teacher creates a paper', text: 'Pick a class and chapter, then set the specs: 10–100 MCQs, difficulty, question types, board and Urdu or English. ClassTech AI drafts the lesson plan and the paper — you review and edit before sharing.' },
              { n: '2', title: 'Student joins and takes the quiz', text: 'Students join with a class code and take the quiz one question at a time, with two hints per question and autosave — even on a slow connection.' },
              { n: '3', title: 'Teacher sees what to re-teach', text: 'Results show a weak-topic heat strip: which questions the class got wrong. One tap makes a re-teach lesson plan or a 5-question practice quiz.' },
            ].map((s) => (
              <div key={s.n} className="card p-5">
                <div className="w-10 h-10 rounded-full bg-[var(--teal)] text-white flex items-center justify-center font-extrabold text-lg">{s.n}</div>
                <div className="font-bold text-lg mt-3">{s.title}</div>
                <p className="text-sm text-[var(--muted)] mt-2">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* For teachers / For students */}
        <section id="teachers" className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="card p-6">
              <h2 className="text-2xl font-extrabold">For teachers</h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li><b>Lesson plan generator</b> — objectives, timed activities, materials, assessment and homework, in minutes.</li>
                <li><b>Specifications panel</b> — presets first, then full control: MCQ count, difficulty, question types, marks, time limit and a custom instruction.</li>
                <li><b>Assign to a class</b> — share one class code, students join in seconds.</li>
                <li><b>Results heat strip</b> — see the weak questions at a glance, with a teaching signal for the next lesson.</li>
                <li><b>Answer key included</b> — every paper comes with a teacher-only answer key, ready to print.</li>
              </ul>
              <button onClick={onRegister} className="btn-primary w-full mt-5">Create a teacher account</button>
            </div>
            <div id="students" className="card p-6">
              <h2 className="text-2xl font-extrabold">For students</h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li><b>Study from a PDF or a topic</b> — upload a chapter, paste text, or just type the topic.</li>
                <li><b>Summary + Must Remember</b> — the chapter in plain words, with the key points to revise.</li>
                <li><b>10 flashcards</b> — flip, shuffle and mark the ones you know.</li>
                <li><b>Practice quiz</b> — 10 questions with instant score and explanations, and a fix plan for weak topics.</li>
                <li><b>AI Tutor</b> — ask a doubt and get an answer only from your chapter, in English or simple Urdu.</li>
              </ul>
              <button onClick={onRegister} className="btn-primary w-full mt-5">Create a student account</button>
            </div>
          </div>
        </section>

        {/* Interactive demo */}
        <section id="demo" className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Try it — no login needed</h2>
          <p className="text-[var(--muted)] mt-2">A real sample from the app. Answer the question, then ask the tutor.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <div className="card p-5">
              <div className="text-xs font-bold text-[var(--amber)] uppercase">Sample quiz</div>
              <div className="text-xs text-[var(--muted)] mt-1">{QUIZ.topic}</div>
              <div className="font-bold text-lg mt-3">{QUIZ.q}</div>
              <div className="hint-box rounded-xl p-3 text-sm mt-3">{QUIZ.hint}</div>
              <div className="space-y-2 mt-4">
                {QUIZ.options.map((o, i) => {
                  const isCorrect = i === QUIZ.correct
                  const isPicked = picked === i
                  return (
                    <button key={o} onClick={() => setPicked(i)} disabled={picked !== null}
                      className={`w-full min-h-[48px] text-left px-4 rounded-xl border-2 font-semibold ${picked === null ? 'border-[var(--line)] bg-white hover:border-[var(--teal)]' : isCorrect ? 'border-green-600 bg-green-50 text-green-800' : isPicked ? 'border-red-600 bg-red-50 text-red-800' : 'border-[var(--line)] bg-white opacity-60'}`}>
                      {String.fromCharCode(65 + i)}. {o} {picked !== null && isCorrect ? '✓' : ''} {isPicked && !isCorrect ? '✗' : ''}
                    </button>
                  )
                })}
              </div>
              {picked !== null && (
                <p className={`text-sm mt-3 ${picked === QUIZ.correct ? 'text-green-800' : 'text-red-800'}`}>
                  {picked === QUIZ.correct ? QUIZ.explain : 'Not quite — the correct answer is Leaf. The leaf contains chlorophyll, which traps sunlight for photosynthesis.'}
                </p>
              )}
            </div>
            <div className="card p-5">
              <div className="text-xs font-bold text-[var(--amber)] uppercase">Sample tutor</div>
              <div className="text-xs text-[var(--muted)] mt-1">This chapter only · answers come from your chapter</div>
              <div className="flex flex-wrap gap-2 mt-4">
                {TUTOR_QA.map((x) => (
                  <button key={x.q} onClick={() => askTutor(x.q)} className="min-h-[44px] px-3 rounded-full border border-[var(--line)] bg-white text-sm font-semibold hover:border-[var(--teal)]">{x.q}</button>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <input value={tutorInput} onChange={(e) => setTutorInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { askTutor(tutorInput); setTutorInput('') } }} placeholder="Ask about this chapter…" className="flex-1 min-h-[44px] px-3 rounded-xl border border-[var(--line)]" />
                <button onClick={() => { askTutor(tutorInput); setTutorInput('') }} className="btn-primary px-4 text-sm">Ask</button>
              </div>
              {tutorMsg && (
                <div className={`rounded-xl p-3 mt-4 text-sm ${tutorMsg.refusal ? 'hint-box' : 'bg-[var(--teal-tint)]'}`}>
                  {tutorQ && <div className="font-bold mb-1">You: {tutorQ}</div>}
                  <div>{tutorMsg.a}</div>
                  {tutorMsg.cite && <div className="mt-2"><span className="text-xs font-bold bg-white rounded-full px-2 py-1">📖 {tutorMsg.cite}</span></div>}
                </div>
              )}
              {!tutorMsg && <p className="text-sm text-[var(--muted)] mt-4">Tap a question above, or type your own — the tutor answers only from this chapter.</p>}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--line)] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <div className="font-extrabold text-lg text-[var(--teal-dark)]">ClassTech AI</div>
            <p className="text-sm text-[var(--muted)]">Class + Technology — AI that makes teaching and learning easier.</p>
          </div>
          <div className="text-sm text-[var(--muted)]">Built for Pakistani schools · English + Urdu · Phone and laptop</div>
          <button onClick={onLogin} className="min-h-[44px] px-4 rounded-xl border-2 border-[var(--line)] bg-white font-bold text-sm">Log in</button>
        </div>
      </footer>
    </div>
  )
}
