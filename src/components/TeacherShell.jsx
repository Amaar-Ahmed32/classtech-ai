import React, { useState } from 'react'
import { Card, Tag, Field, inputCls } from './ui.jsx'
import SpecForm from './SpecForm.jsx'
import ResultsDashboard from './ResultsDashboard.jsx'
import { generatePaper } from '../lib/generator.js'
import { generateWithGemini, GEMINI_ENABLED } from '../lib/gemini.js'
import { makeCode } from '../lib/store.js'

const STEPS = ['Chapter', 'Specifications', 'Review and edit', 'Assign', 'Results']

export default function TeacherShell({ user, state, update, onLogout, lang, setLang, t }) {
  const [tab, setTab] = useState('home')
  const [step, setStep] = useState(0)
  const [spec, setSpec] = useState({ subject: 'Science', classNo: 8, topic: 'Photosynthesis', period: 40, board: 'Punjab', language: 'English', mcqCount: 10, difficulty: 'Mixed', types: ['MCQ', 'Short'], focus: '', marksPerQ: 1, timeLimit: 20, custom: '' })
  const [generated, setGenerated] = useState(null)
  const [modeLabel, setModeLabel] = useState('Demo mode')
  const [generating, setGenerating] = useState(false)
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [className, setClassName] = useState('')
  const myClasses = state.classes.filter((c) => c.teacherId === user.id)
  const myQuizzes = state.quizzes.filter((q) => myClasses.some((c) => c.id === q.assignedClassId) || q.teacherId === user.id)

  const doGenerate = async () => {
    setGenerating(true)
    const fallback = () => generatePaper(spec)
    const res = await generateWithGemini(
      `Generate a lesson plan and quiz for Class ${spec.classNo} ${spec.subject}, topic "${spec.topic}", period ${spec.period} minutes, board ${spec.board}, language ${spec.language}. Specifications: ${spec.mcqCount} MCQs, difficulty ${spec.difficulty}, types ${spec.types.join(', ')}, focus "${spec.focus}", marks per question ${spec.marksPerQ}, time limit ${spec.timeLimit} minutes. Custom instruction: "${spec.custom}". Return JSON: {"plan":{"title":"...","objectives":["..."],"intro":"...","activities":[{"name":"...","minutes":0}],"materials":["..."],"assessment":"...","homework":"..."},"questions":[{"question":"...","options":["...","...","...","..."],"answer":0,"explanation":"...","difficulty":"Medium"} x ${spec.mcqCount}],"shortQs":[{"question":"...","modelAnswer":"..."} x 5]}`,
      fallback,
    )
    setModeLabel(res.mode === 'gemini' ? 'Gemini' : 'Demo mode')
    setGenerated({ ...res.data, spec: { ...spec } })
    setGenerating(false)
    setStep(2)
  }
  const assignQuiz = () => {
    if (!generated || !selectedClass) return
    const quiz = {
      id: 'qz' + Date.now(), title: `${spec.topic} — Class ${spec.classNo} ${spec.subject}`,
      topic: spec.topic, subject: spec.subject, classNo: spec.classNo, board: spec.board,
      difficulty: spec.difficulty, mcqCount: spec.mcqCount, marksPerQ: spec.marksPerQ,
      timeLimit: spec.timeLimit, assignedClassId: selectedClass, teacherId: user.id,
      questions: generated.questions, shortQs: generated.shortQs,
    }
    update((s) => ({ ...s, quizzes: [...s.quizzes, quiz], plans: [...s.plans, { id: 'pl' + Date.now(), ...generated.plan, spec: { ...spec } }] }))
    setSelectedQuiz(quiz)
    setStep(4)
    setTab('results')
  }
  const nav = [['home', t.home], ['create', t.create], ['classes', t.classes], ['results', t.results], ['library', t.library]]

  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-white border-b md:border-b-0 md:border-r md:w-60 md:min-h-screen md:sticky md:top-0 no-print">
        <div className="px-4 py-3 flex md:flex-col justify-between md:gap-1 items-center md:items-start">
          <b className="text-[var(--teal-dark)]">ClassTech AI</b>
          <Tag tone="teal">Teacher</Tag>
          <div className="hidden md:flex flex-col gap-1 w-full mt-2">
            {nav.map(([k, label]) => <button key={k} onClick={() => setTab(k)} className={`text-left min-h-[44px] px-3 rounded-xl font-bold ${tab === k ? 'bg-[var(--teal-tint)] text-[var(--teal-dark)]' : ''}`}>{label}</button>)}
          </div>
          <div className="hidden md:flex gap-2 mt-2">
            <button onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className="text-xs font-bold border rounded-full px-3 py-2">{lang === 'en' ? 'Urdu' : 'English'}</button>
            <button onClick={onLogout} className="text-xs font-bold underline">Log out</button>
          </div>
        </div>
        <div className="flex md:hidden overflow-x-auto px-2 pb-2 gap-2">
          {nav.map(([k, label]) => <button key={k} onClick={() => setTab(k)} className={`whitespace-nowrap px-3 py-2 rounded-full text-sm font-bold ${tab === k ? 'bg-[var(--teal)] text-white' : 'bg-gray-100'}`}>{label}</button>)}
        </div>
      </aside>
      <main className="flex-1 max-w-4xl mx-auto px-4 py-4 space-y-4 w-full">
        {tab === 'home' && (
          <>
            <h1 className="text-2xl font-extrabold">Hello, {user.name.split(' ')[0]}</h1>
            <button onClick={() => { setTab('create'); setStep(0) }} className="btn-primary px-6">+ Create lesson plan & quiz</button>
            <div className="grid sm:grid-cols-2 gap-3">
              {myClasses.map((c) => (
                <Card key={c.id}><div className="font-bold">{c.name}</div><div className="text-sm">Class code: <span className="mono font-bold">{c.code}</span></div><div className="text-xs text-[var(--muted)]">{c.students.length} student(s) joined</div></Card>
              ))}
              {!myClasses.length && <Card><p>No class yet. Create one below.</p></Card>}
            </div>
            <Card>
              <div className="font-bold mb-2">Create a class</div>
              <div className="flex gap-2"><input className={inputCls()} value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. Class 8 — Science" />
              <button className="btn-primary px-4" onClick={() => { if (!className.trim()) return; update((s) => ({ ...s, classes: [...s.classes, { id: 'c' + Date.now(), name: className.trim(), code: makeCode(), teacherId: user.id, students: [] }] })); setClassName('') }}>Create</button></div>
            </Card>
            <Card><div className="font-bold">Latest results</div><p className="text-sm text-[var(--muted)]">{state.attempts.length} attempt(s) so far across your quizzes.</p></Card>
          </>
        )}
        {tab === 'create' && (
          <>
            <h1 className="text-2xl font-extrabold">Create — lesson plan & quiz</h1>
            <div className="flex gap-1 flex-wrap">{STEPS.map((s, i) => <button key={s} onClick={() => setStep(i)} className={`px-3 py-2 rounded-full text-xs font-bold ${i === step ? 'bg-[var(--teal)] text-white' : i < step ? 'bg-[var(--teal-tint)]' : 'bg-gray-100'}`}>{i + 1}. {s}</button>)}</div>
            {step === 0 && <Card><SpecForm spec={spec} setSpec={setSpec} /><button onClick={() => setStep(1)} className="btn-primary w-full mt-3">Next: Specifications →</button></Card>}
            {step === 1 && <Card><SpecForm spec={spec} setSpec={setSpec} />
              <button disabled={generating} onClick={doGenerate} className="btn-primary w-full mt-3">{generating ? 'Writing your questions… usually 20–40 seconds' : 'Generate paper'}</button>
              <p className="text-xs text-[var(--muted)] mt-2">Mode: {GEMINI_ENABLED ? 'Gemini (if key set)' : 'Demo mode'} — AI draft. You review before sharing.</p></Card>}
            {step === 2 && (
              <Card>
                {!generated ? <p>No paper yet. Go back and generate one.</p> : <>
                  <div className="flex justify-between"><h2 className="font-bold text-lg">{generated.plan.title}</h2><Tag tone="teal">{modeLabel}</Tag></div>
                  <p className="text-xs text-[var(--muted)]">AI draft — review before sharing. You can edit every question below.</p>
                  <h3 className="font-bold mt-3">Objectives</h3><ul className="list-disc pl-5 text-sm">{generated.plan.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
                  <h3 className="font-bold mt-3">Activities ({generated.plan.activities.reduce((s, a) => s + a.minutes, 0)} min total)</h3>
                  {generated.plan.activities.map((a, i) => <div key={i} className="text-sm flex justify-between"><span>{a.name}</span><b>{a.minutes} min</b></div>)}
                  <h3 className="font-bold mt-3">Quiz — {generated.questions.length} MCQs (answer key: teacher only)</h3>
                  {generated.questions.slice(0, 10).map((q, i) => (
                    <div key={q.id} className="border-b py-2 text-sm">
                      <input className="w-full font-semibold bg-transparent" value={q.question} onChange={(e) => { const qs = [...generated.questions]; qs[i] = { ...qs[i], question: e.target.value }; setGenerated({ ...generated, questions: qs }) }} />
                      <p className="text-xs text-green-800">✓ Answer: {q.options[q.answer]} — {q.explanation}</p>
                    </div>
                  ))}
                  {generated.questions.length > 10 && <p className="text-xs text-[var(--muted)]">…and {generated.questions.length - 10} more MCQs in the paper.</p>}
                  <button onClick={() => setStep(3)} className="btn-primary w-full mt-3">Next: Assign →</button>
                </>}
              </Card>
            )}
            {step === 3 && (
              <Card>
                <div className="font-bold mb-2">Assign to a class</div>
                <Field label="Choose class"><select className={inputCls()} value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}><option value="">Select a class…</option>{myClasses.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.code}</option>)}</select></Field>
                <button disabled={!generated || !selectedClass} onClick={assignQuiz} className="btn-primary w-full mt-3 disabled:opacity-40">Assign quiz to class</button>
                <p className="text-xs text-[var(--muted)] mt-2">Students in that class will see it on their Home tab. Share the class code for new students to join.</p>
              </Card>
            )}
            {step === 4 && selectedQuiz && <ResultsDashboard quiz={selectedQuiz} attempts={state.attempts.filter((a) => a.quizId === selectedQuiz.id)} />}
          </>
        )}
        {tab === 'classes' && (
          <><h1 className="text-2xl font-extrabold">My classes</h1>
          {myClasses.map((c) => <Card key={c.id}><div className="font-bold">{c.name}</div><div className="text-sm">Code: <span className="mono font-bold">{c.code}</span> · {c.students.length} student(s)</div></Card>)}
          {!myClasses.length && <Card><p>No classes yet.</p></Card>}</>
        )}
        {tab === 'results' && (
          <><h1 className="text-2xl font-extrabold">Results</h1>
          <div className="flex flex-wrap gap-2">{myQuizzes.map((q) => <button key={q.id} onClick={() => setSelectedQuiz(q)} className={`px-3 py-2 rounded-full text-sm font-bold ${selectedQuiz && selectedQuiz.id === q.id ? 'bg-[var(--teal)] text-white' : 'bg-white border'}`}>{q.title}</button>)}</div>
          {selectedQuiz ? <ResultsDashboard quiz={selectedQuiz} attempts={state.attempts.filter((a) => a.quizId === selectedQuiz.id)} /> : <Card><p>Select a quiz above to see its results.</p></Card>}</>
        )}
        {tab === 'library' && (
          <><h1 className="text-2xl font-extrabold">Library</h1>
          {state.plans.length ? state.plans.map((p) => <Card key={p.id}><div className="font-bold">{p.title}</div><div className="text-sm text-[var(--muted)]">{p.objectives[0]}</div><button onClick={() => window.print()} className="mt-2 text-sm font-bold underline no-print">Print / Save as PDF</button></Card>) : <Card><p>No saved lesson plans yet. Generate one in Create.</p></Card>}
          <Card><div className="font-bold">Saved quizzes</div>{myQuizzes.map((q) => <div key={q.id} className="text-sm py-1 border-b">{q.title} — {q.mcqCount} MCQs</div>)}</Card></>
        )}
      </main>
    </div>
  )
}
