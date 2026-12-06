import React, { useState } from 'react'

const FEATURES = [
  'Lesson plans in minutes',
  'Quizzes that match your chapter',
  'A tutor that knows your book',
  'See what your class missed',
]

export default function Landing({ onLogin, onRegister, onDemoLogin }) {
  const [showDemo, setShowDemo] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      {/* Top nav */}
      <header className="sticky top-0 z-10 bg-white/95 border-b border-[var(--line)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
          <a href="#top" className="font-extrabold text-xl text-[var(--teal-dark)] whitespace-nowrap">ClassTech AI</a>
          <nav className="hidden md:flex gap-6 text-sm font-semibold text-[var(--muted)]">
            <a href="#features" className="hover:text-[var(--teal-dark)]">Features</a>
            <a href="#teachers" className="hover:text-[var(--teal-dark)]">For Teachers</a>
            <a href="#students" className="hover:text-[var(--teal-dark)]">For Students</a>
          </nav>
          <div className="ml-auto flex gap-2">
            <button onClick={onLogin} className="min-h-[44px] px-4 rounded-xl bg-white font-bold text-sm text-[var(--teal-dark)]">Log in</button>
            <button onClick={onRegister} className="btn-primary min-h-[44px] px-4 text-sm">Get started</button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-20 sm:pt-32 sm:pb-28 text-center">
          <p className="text-sm font-bold text-[var(--teal-dark)] tracking-wide">For Pakistani schools · Class 1–12</p>
          <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight mt-4">Learn smarter.<br />Teach easier.</h1>
          <p className="text-lg text-[var(--muted)] mt-5 max-w-xl mx-auto">
            ClassTech AI turns a chapter into lesson plans, quizzes and a tutor — in English and Urdu.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <button onClick={onRegister} className="btn-primary px-7 py-3">Get started</button>
            <button onClick={() => setShowDemo((v) => !v)} className="min-h-[48px] px-7 rounded-xl border-2 border-[var(--line)] bg-white font-bold text-[var(--teal-dark)]">Try demo</button>
          </div>

          {showDemo && (
            <div className="card p-5 mt-8 max-w-md mx-auto text-left">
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
        </section>

        {/* Features */}
        <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <div key={f} className="card p-6">
                <div className="w-2 h-2 rounded-full bg-[var(--teal)]" />
                <div className="font-bold text-lg mt-4 leading-snug">{f}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Teachers / Students */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid md:grid-cols-2 gap-12">
            <div id="teachers">
              <h2 className="text-2xl font-extrabold">For teachers</h2>
              <p className="text-[var(--muted)] mt-2">Less paperwork. More teaching.</p>
              <ul className="mt-5 space-y-2 text-[15px]">
                <li>Lesson plans in minutes</li>
                <li>Papers with your specs — 10 to 100 MCQs</li>
                <li>See weak topics at a glance</li>
              </ul>
            </div>
            <div id="students">
              <h2 className="text-2xl font-extrabold">For students</h2>
              <p className="text-[var(--muted)] mt-2">Study from your own book.</p>
              <ul className="mt-5 space-y-2 text-[15px]">
                <li>Summary, flashcards and quiz</li>
                <li>A tutor that answers from the chapter</li>
                <li>Practice what you missed</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="border-y border-[var(--line)]">
          <p className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-center text-sm font-semibold text-[var(--muted)]">
            Punjab · Sindh · Federal · KPK · Balochistan · Cambridge &nbsp;—&nbsp; Class 1–12 &nbsp;—&nbsp; English + Urdu
          </p>
        </section>

        {/* Final CTA */}
        <section className="bg-[var(--teal)] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold">Ready for an easier class?</h2>
            <button onClick={onRegister} className="mt-7 min-h-[48px] px-8 rounded-xl bg-white text-[var(--teal-dark)] font-bold">Get started</button>
          </div>
        </section>
      </main>

      <footer className="bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-2 items-center justify-between text-sm text-[var(--muted)]">
          <span className="font-extrabold text-[var(--teal-dark)]">ClassTech AI</span>
          <span>Built for Pakistani schools</span>
          <button onClick={onLogin} className="font-bold text-[var(--teal-dark)]">Log in</button>
        </div>
      </footer>
    </div>
  )
}
