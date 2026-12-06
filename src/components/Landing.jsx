import React, { useState } from 'react'

const HEAT = [
  { label: 'Gases', pct: 89 },
  { label: 'Chlorophyll', pct: 84 },
  { label: 'Products', pct: 72 },
  { label: 'Stomata', pct: 38 },
  { label: 'Light', pct: 81 },
]

const STEPS = [
  { n: 1, title: 'Chapter', text: 'Pick the class, subject and chapter.' },
  { n: 2, title: 'Specifications', text: 'Choose a preset, then board, language, time and difficulty.' },
  { n: 3, title: 'Review and edit', text: 'Check every question and the answer key.' },
  { n: 4, title: 'Assign', text: 'Send it to a class and share the class code.' },
  { n: 5, title: 'Results', text: 'Read the heat strip and act on the teaching signal.' },
]

const TRUST = [
  {
    title: 'AI drafts are labelled',
    text: 'Every generated paper and lesson plan says “AI draft. Review before sharing.” with Edit and Regenerate.',
  },
  {
    title: 'Tutor answers cite the chapter',
    text: 'Each answer shows the section it used. Out-of-chapter questions get a polite refusal and a suggested question.',
  },
  {
    title: 'Roles are fixed',
    text: 'A user picks Teacher or Student once at registration. The server checks the role on every request.',
  },
  {
    title: 'Works on weak connections',
    text: 'Quiz answers autosave on the device and sync when the connection returns.',
  },
]

export default function Landing({ onLogin, onRegister, onDemoLogin }) {
  const [showDemo, setShowDemo] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/95 border-b border-[var(--line)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
          <a href="#top" className="font-extrabold text-xl text-[var(--teal-dark)] whitespace-nowrap">ClassTech AI</a>
          <nav className="hidden md:flex gap-6 text-sm font-semibold text-[var(--muted)]">
            <a href="#roles" className="hover:text-[var(--teal-dark)]">For Teachers &amp; Students</a>
            <a href="#flow" className="hover:text-[var(--teal-dark)]">How it works</a>
            <a href="#trust" className="hover:text-[var(--teal-dark)]">Teacher in charge</a>
            <a href="#urdu" className="hover:text-[var(--teal-dark)]">Urdu</a>
          </nav>
          <div className="ml-auto flex gap-2">
            <button onClick={onLogin} className="min-h-[44px] px-4 rounded-xl bg-white font-bold text-sm text-[var(--teal-dark)]">Log in</button>
            <button onClick={onRegister} className="btn-primary min-h-[44px] px-4 text-sm">Get started</button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-16 sm:pt-24 sm:pb-20">
          <p className="text-sm font-bold text-[var(--teal-dark)] tracking-wide">For Pakistani schools · Class 1–12 · English and Urdu</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mt-4 max-w-3xl">
            Lesson plans, test papers and a tutor that stays inside the chapter.
          </h1>
          <p className="text-lg text-[var(--muted)] mt-5 max-w-2xl">
            ClassTech AI helps teachers prepare a full paper in under a minute and shows them what to re-teach.
            Students practise, get a fix plan after every quiz, and ask doubts in English or Urdu.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <button onClick={onRegister} className="btn-primary px-7 py-3">Create an account</button>
            <a href="#roles" className="min-h-[48px] px-7 rounded-xl border-2 border-[var(--line)] bg-white font-bold text-[var(--teal-dark)] inline-flex items-center justify-center">See how it works</a>
            <button onClick={() => setShowDemo((v) => !v)} className="min-h-[48px] px-7 rounded-xl border-2 border-[var(--line)] bg-white font-bold text-[var(--teal-dark)]">Try demo</button>
          </div>
          <p className="text-sm text-[var(--muted)] mt-4">One login, two dashboards: Teacher and Student. Works on phone and laptop.</p>

          {showDemo && (
            <div className="card p-5 mt-8 max-w-md text-left">
              <div className="font-bold">Try it — no sign-up needed</div>
              <p className="text-sm text-[var(--muted)] mt-1">
                <span className="mono">teacher@demo.pk</span> · <span className="mono">student@demo.pk</span> · password <span className="mono">demo123</span>
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <button onClick={() => onDemoLogin('teacher')} className="btn-primary flex-1 min-h-[44px] px-4 text-sm">Log in as Teacher</button>
                <button onClick={() => onDemoLogin('student')} className="btn-primary flex-1 min-h-[44px] px-4 text-sm">Log in as Student</button>
              </div>
            </div>
          )}

          {/* Live preview cards */}
          <div className="grid md:grid-cols-3 gap-4 mt-12">
            {/* Photosynthesis Quiz card */}
            <div className="card p-5 md:col-span-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-extrabold text-lg leading-snug">Photosynthesis Quiz</div>
                  <p className="text-sm text-[var(--muted)] mt-1">Class 8 Science · 19 of 24 submitted · class average 68%</p>
                </div>
                <span className="text-xs font-bold px-2 py-1 rounded-full bg-[var(--teal-tint)] text-[var(--teal-dark)] whitespace-nowrap">Live preview</span>
              </div>
              {/* Heat strip */}
              <div className="flex gap-2 mt-5">
                {HEAT.map((h) => (
                  <div key={h.label} className="flex-1 text-center">
                    <div className="h-2 rounded-full bg-[var(--line)] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${h.pct}%`, background: h.pct < 50 ? 'var(--amber)' : 'var(--teal)' }}
                      />
                    </div>
                    <div className="text-sm font-extrabold mt-2">{h.pct}%</div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">{h.label}</div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-5">
                {HEAT.map((h) => (
                  <span key={h.label} className="text-xs font-bold px-2.5 py-1 rounded-full border border-[var(--line)] text-[var(--muted)]">{h.label}</span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {/* Teaching signal card */}
              <div className="card p-5 flex-1">
                <div className="text-xs font-bold tracking-wide text-[var(--amber)] uppercase">Teaching signal</div>
                <p className="font-bold leading-snug mt-2">Re-teach stomata and rate factors next period. That is where the class lost the most marks.</p>
              </div>
              {/* Tutor refusal card */}
              <div className="card p-5 flex-1">
                <div className="text-xs font-bold tracking-wide text-[var(--teal-dark)] uppercase">Chapter tutor</div>
                <p className="text-sm font-bold mt-2">Q: What is the capital of France?</p>
                <p className="text-sm text-[var(--muted)] mt-1">A: That isn’t in this chapter, so I can’t answer it here. Try: “What does the nucleus do?”</p>
              </div>
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 scroll-mt-20">
          <h2 className="text-3xl sm:text-4xl font-extrabold">One platform, two focused workspaces</h2>
          <p className="text-[var(--muted)] mt-3 max-w-2xl">Each role gets short screens and one main action on each, instead of one long page.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-8">
            {/* Teacher */}
            <div className="card p-6 sm:p-8">
              <span className="text-xs font-bold px-2 py-1 rounded-full bg-[var(--teal-tint)] text-[var(--teal-dark)]">Teacher</span>
              <h3 className="text-2xl font-extrabold mt-4">Prepare, assign, then act on results</h3>
              <ul className="mt-5 space-y-4 text-[15px] leading-relaxed">
                <li><strong>Lesson plan and paper generator.</strong> Objectives, timed activities, 10–100 MCQs and a teacher-only answer key.</li>
                <li><strong>Presets first.</strong> Board-exam paper, 10-minute quiz or revision test, with full controls under “More options”.</li>
                <li><strong>Class codes.</strong> Students join with one code.</li>
                <li><strong>Heat strip.</strong> See the percent of students who got each question right.</li>
                <li><strong>One-tap re-teach.</strong> Make a re-teach lesson plan or a 5-question practice quiz.</li>
              </ul>
            </div>
            {/* Student */}
            <div className="card p-6 sm:p-8">
              <span className="text-xs font-bold px-2 py-1 rounded-full bg-[var(--amber-tint)] text-[var(--amber)]">Student</span>
              <h3 className="text-2xl font-extrabold mt-4">Practise, fix weak topics, ask doubts</h3>
              <ul className="mt-5 space-y-4 text-[15px] leading-relaxed">
                <li><strong>Four tabs.</strong> Home, Quizzes, Study and Tutor.</li>
                <li><strong>Study sets.</strong> Upload a PDF or type a topic to get a summary, Must Remember points and 10 flashcards.</li>
                <li><strong>One question per screen.</strong> Two hints per question, autosave and a progress strip.</li>
                <li><strong>Result and fix plan.</strong> Score, right and wrong strip, the weak topic and the section to re-read.</li>
                <li><strong>Chapter tutor.</strong> Answers come only from the student’s own chapter.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Teacher flow */}
        <section id="flow" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 scroll-mt-20">
          <h2 className="text-3xl sm:text-4xl font-extrabold">The teacher’s flow in five steps</h2>
          <p className="text-[var(--muted)] mt-3 max-w-2xl">From chapter to results, each step is its own screen.</p>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
            {STEPS.map((s) => (
              <li key={s.n} className="card p-5">
                <div className="w-9 h-9 rounded-full bg-[var(--teal)] text-white font-extrabold flex items-center justify-center">{s.n}</div>
                <div className="font-extrabold text-lg mt-4">{s.title}</div>
                <p className="text-sm text-[var(--muted)] mt-1 leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Trust */}
        <section id="trust" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 scroll-mt-20">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Designed so teachers stay in charge</h2>
          <p className="text-[var(--muted)] mt-3 max-w-2xl">AI output is a draft. These rules are built into the product.</p>
          <div className="grid sm:grid-cols-2 gap-4 mt-8">
            {TRUST.map((c) => (
              <div key={c.title} className="card p-6">
                <div className="font-extrabold text-lg leading-snug">{c.title}</div>
                <p className="text-[15px] text-[var(--muted)] mt-2 leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Urdu */}
        <section id="urdu" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 scroll-mt-20">
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold">Urdu is a full language, not a translation box</h2>
              <p className="text-[var(--muted)] mt-4 leading-relaxed">
                A language switch sits in the top bar of every screen. Urdu mode uses right-to-left layout
                and the Noto Nastaliq Urdu typeface. Students can type in English, Urdu or a mix.
              </p>
            </div>
            <div className="card p-6">
              <div className="text-xs font-bold tracking-wide text-[var(--teal-dark)] uppercase">Sample tutor answer in Urdu</div>
              <p className="urdu mt-4" dir="rtl">فوٹوسنتھیسز میں پودے سورج کی روشنی، پانی اور کاربن ڈائی آکسائیڈ سے خوراک بناتے ہیں۔</p>
              <p className="text-sm text-[var(--muted)] mt-3">In photosynthesis, plants make food from sunlight, water and carbon dioxide.</p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[var(--teal)] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold">Ready for an easier class?</h2>
            <p className="text-white/85 mt-3 max-w-xl mx-auto">One login, two dashboards: Teacher and Student. Works on phone and laptop.</p>
            <div className="flex flex-wrap justify-center gap-3 mt-7">
              <button onClick={onRegister} className="min-h-[48px] px-8 rounded-xl bg-white text-[var(--teal-dark)] font-bold">Create an account</button>
              <button onClick={onLogin} className="min-h-[48px] px-8 rounded-xl border-2 border-white/60 text-white font-bold">Log in</button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-2 items-center justify-between text-sm text-[var(--muted)]">
          <span className="font-extrabold text-[var(--teal-dark)]">ClassTech AI</span>
          <span>Built for Pakistani schools</span>
        </div>
      </footer>
    </div>
  )
}
