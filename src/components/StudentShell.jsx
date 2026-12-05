import React, { useState } from 'react'
import { Card, Tag, ScoreRing, ProgressBar, Field, inputCls } from './ui.jsx'
import QuizPlayer from './QuizPlayer.jsx'
import ResultSummary from './ResultSummary.jsx'
import TutorChat from './TutorChat.jsx'
import { generateStudySet, practiceQuestions } from '../lib/generator.js'
import { generateWithGemini } from '../lib/gemini.js'
import { extractPdfText } from '../lib/pdf.js'

export default function StudentShell({ user, state, update, onLogout, lang, setLang, t }) {
  const [tab, setTab] = useState('home')
  const [taking, setTaking] = useState(null)
  const [result, setResult] = useState(null)
  const [practice, setPractice] = useState(null)
  const [joinCode, setJoinCode] = useState('')
  const [topic, setTopic] = useState('Photosynthesis')
  const [chapterText, setChapterText] = useState('')
  const [studySet, setStudySet] = useState(null)
  const [modeLabel, setModeLabel] = useState('Demo mode')
  const [flipped, setFlipped] = useState({})
  const [known, setKnown] = useState({})
  const [pdfMsg, setPdfMsg] = useState('')

  const myClasses = state.classes.filter((c) => c.students.includes(user.id))
  const myQuizzes = state.quizzes.filter((q) => myClasses.some((c) => c.id === q.assignedClassId))
  const myAttempts = state.attempts.filter((a) => a.studentId === user.id)
  const avg = myAttempts.length ? Math.round(myAttempts.reduce((s, a) => s + (a.score / Math.max(1, a.total)) * 100, 0) / myAttempts.length) : 0
  const due = myQuizzes.find((q) => !myAttempts.some((a) => a.quizId === q.id))

  // Generate questions for a quiz on demand (seed quizzes store only the spec)
  const openQuiz = (quiz) => {
    let q = quiz
    if (!q.questions) {
      import('../lib/generator.js').then(({ generatePaper }) => {
        const { questions, shortQs } = generatePaper({ topic: q.topic, subject: q.subject, classNo: q.classNo, period: 40, mcqCount: q.mcqCount || 10, difficulty: q.difficulty || 'Mixed', types: ['MCQ', 'Short'], board: q.board, language: 'English', marksPerQ: 1, timeLimit: q.timeLimit || 20 })
        const full = { ...q, questions, shortQs }
        update((s) => ({ ...s, quizzes: s.quizzes.map((x) => (x.id === q.id ? full : x)) }))
        setTaking(full)
      })
      return
    }
    setTaking(q)
  }
  const submitQuiz = (answers) => {
    const questions = taking.questions || []
    let score = 0
    questions.forEach((qq) => { if (answers[qq.id] === qq.answer) score += 1 })
    const attempt = { id: 'a' + Date.now(), quizId: taking.id, studentId: user.id, studentName: user.name, score, total: questions.length, answers, date: new Date().toISOString() }
    update((s) => ({ ...s, attempts: [...s.attempts, attempt] }))
    setResult({ quiz: taking, answers, attempt })
    setTaking(null)
    setTab('home')
  }
  const makeStudySet = async () => {
    const text = chapterText.trim()
    const fallback = () => generateStudySet(topic, text)
    const res = await generateWithGemini(
      `Create a study set for the topic "${topic}" for a Class 8 student in Pakistan. Chapter text: ${text.slice(0, 4000) || '(no chapter text supplied)'}. Return JSON: {"summary":[{"heading":"...","body":"..."} x5], "mustRemember":["..." x7], "flashcards":[{"front":"...","back":"..."} x10], "questions":[{"question":"...","options":["...","...","...","..."],"answer":0,"explanation":"...","difficulty":"Medium"} x10]}`,
      fallback,
    )
    setModeLabel(res.mode === 'gemini' ? 'Gemini' : 'Demo mode')
    const data = res.data
    const set = { id: 'ss' + Date.now(), topic, summary: data.summary, mustRemember: data.mustRemember, flashcards: data.flashcards.map((f, i) => ({ ...f, id: 'f' + (i + 1) })), questions: data.questions.map((q, i) => ({ ...q, id: 'q' + (i + 1) })), best: 0, created: new Date().toISOString() }
    setStudySet(set)
    update((s) => ({ ...s, studySets: [...s.studySets, set] }))
  }
  const onPdf = async (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    setPdfMsg('Reading PDF…')
    try {
      const r = await extractPdfText(file)
      if (r.scanned) { setPdfMsg('This PDF looks scanned — no text found. Paste the chapter text below instead.'); setChapterText('') }
      else { setChapterText(r.text); setTopic(file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ')); setPdfMsg(`Read ${r.usedPages} of ${r.pages} pages.`) }
    } catch (err) { setPdfMsg('Could not read this PDF. Paste the chapter text below instead.') }
  }
  const tabs = [['home', t.home], ['quizzes', t.quizzes], ['study', t.study], ['tutor', t.tutor]]

  if (taking) return <div className="p-4"><QuizPlayer quiz={taking} onSubmit={submitQuiz} onExit={() => setTaking(null)} /></div>
  if (result) return <div className="p-4"><ResultSummary quiz={result.quiz} answers={result.answers}
    onPractice={() => { const pq = { id: 'pq' + Date.now(), title: 'Practise — ' + (result.quiz.topic || ''), topic: result.quiz.topic, questions: practiceQuestions(result.quiz.topic, 'Key terms', 5), timeLimit: 10 }; setResult(null); setPractice(pq); setTaking(pq) }}
    onReview={() => setResult({ ...result, showReview: true })} onExit={() => setResult(null)} /></div>

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <header className="bg-white border-b sticky top-0 z-10 no-print">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
          <b className="text-[var(--teal-dark)]">ClassTech AI</b>
          <div className="flex items-center gap-2">
            <Tag tone="teal">Student</Tag>
            <button onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className="text-xs font-bold border rounded-full px-3 py-2">{lang === 'en' ? 'Urdu' : 'English'}</button>
            <button onClick={onLogout} className="text-xs font-bold underline">Log out</button>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {tab === 'home' && (
          <>
            <h1 className="text-2xl font-extrabold">Hello, {user.name.split(' ')[0]} 👋</h1>
            <p className="text-sm text-[var(--muted)]">What should we do next? Your due quiz is below.</p>
            <div className="grid grid-cols-2 gap-3">
              <Card className="flex items-center gap-3"><ScoreRing score={avg} total={100} size={90} /><div><div className="font-bold">Monthly average</div><div className="text-xs text-[var(--muted)]">{myAttempts.length} quiz(zes) taken</div></div></Card>
              <Card><div className="font-bold mb-1">My classes</div>{myClasses.length ? myClasses.map((c) => <div key={c.id} className="text-sm">{c.name} · <span className="mono font-bold">{c.code}</span></div>) : <p className="text-sm text-[var(--muted)]">No class yet — join one below.</p>}</Card>
            </div>
            {due && (
              <Card className="border-l-4 !border-l-amber-500">
                <div className="flex justify-between items-center"><div><Tag tone="amber">Due soon</Tag><div className="font-bold mt-1">{due.title}</div><div className="text-xs text-[var(--muted)]">{due.mcqCount} MCQs · {due.timeLimit} min</div></div>
                <button onClick={() => openQuiz(due)} className="btn-primary px-5">Start quiz</button></div>
              </Card>
            )}
            <Card>
              <div className="font-bold mb-2">Join a class</div>
              <div className="flex gap-2"><input className={inputCls()} value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="Enter class code, e.g. SCI-4821" />
              <button className="btn-primary px-4" onClick={() => {
                const cls = state.classes.find((c) => c.code.toUpperCase() === joinCode.trim().toUpperCase())
                if (!cls) { alert('No class with that code. Try SCI-4821.'); return }
                update((s) => ({ ...s, classes: s.classes.map((c) => c.id === cls.id && !c.students.includes(user.id) ? { ...c, students: [...c.students, user.id] } : c) }))
                setJoinCode('')
              }}>Join</button></div>
              <p className="text-xs text-[var(--muted)] mt-2">Demo class code: SCI-4821</p>
            </Card>
            {studySet && <Card><div className="font-bold">Continue studying: {studySet.topic}</div><ProgressBar value={studySet.flashcards.filter((f) => known[f.id]).length} max={studySet.flashcards.length} /><button className="mt-2 text-sm font-bold underline" onClick={() => setTab('study')}>Open study set →</button></Card>}
          </>
        )}
        {tab === 'quizzes' && (
          <>
            <h1 className="text-2xl font-extrabold">My quizzes</h1>
            {myQuizzes.length ? myQuizzes.map((q) => {
              const best = myAttempts.filter((a) => a.quizId === q.id).reduce((m, a) => Math.max(m, a.score), 0)
              const done = myAttempts.some((a) => a.quizId === q.id)
              return (
                <Card key={q.id} className="flex justify-between items-center">
                  <div><div className="font-bold">{q.title}</div><div className="text-xs text-[var(--muted)]">{q.mcqCount} MCQs · {q.timeLimit} min · {q.board}</div>{done && <Tag tone="green">Best {best}/{q.mcqCount}</Tag>}</div>
                  <button onClick={() => openQuiz(q)} className="btn-primary px-4">{done ? 'Retake' : 'Start'}</button>
                </Card>
              )
            }) : <Card><p>No quizzes yet. Join a class to see quizzes from your teacher.</p></Card>}
          </>
        )}
        {tab === 'study' && (
          <>
            <h1 className="text-2xl font-extrabold">Study</h1>
            <Card>
              <Field label="Topic"><input className={inputCls()} value={topic} onChange={(e) => setTopic(e.target.value)} /></Field>
              <div className="grid sm:grid-cols-2 gap-3 mt-3">
                <Field label="Upload a PDF chapter (max 60 pages)"><input type="file" accept="application/pdf" className={inputCls()} onChange={onPdf} /></Field>
                <Field label="Or paste chapter text"><textarea className={inputCls()} rows="2" value={chapterText} onChange={(e) => setChapterText(e.target.value)} placeholder="Paste the chapter text here (use this for scanned PDFs)" /></Field>
              </div>
              {pdfMsg && <p className="text-xs text-[var(--muted)] mt-2">{pdfMsg}</p>}
              <button onClick={makeStudySet} className="btn-primary w-full mt-3">Make a study set</button>
              <p className="text-xs text-[var(--muted)] mt-2">Mode: {modeLabel} — no API key needed for the demo.</p>
            </Card>
            {studySet && (
              <>
                <Card><div className="font-bold mb-2">Summary — {studySet.topic}</div>
                  {studySet.summary.map((s, i) => <div key={i} className="mb-2"><b className="text-sm">{s.heading}</b><p className="text-sm">{s.body}</p></div>)}
                  <div className="bg-[var(--teal-tint)] rounded-xl p-3 mt-2"><b>Must Remember</b><ul className="list-disc pl-5 text-sm">{studySet.mustRemember.map((m, i) => <li key={i}>{m}</li>)}</ul></div>
                </Card>
                <Card><div className="font-bold mb-2">Flashcards — tap to flip</div>
                  <div className="grid grid-cols-2 gap-2">
                    {studySet.flashcards.map((f) => (
                      <button key={f.id} onClick={() => setFlipped({ ...flipped, [f.id]: !flipped[f.id] })} className="min-h-[110px] rounded-2xl border p-3 text-left text-sm font-semibold">
                        {flipped[f.id] ? f.back : f.front}
                        <span className="block text-xs mt-2"><span className="underline" onClick={(e) => { e.stopPropagation(); setKnown({ ...known, [f.id]: !known[f.id] }) }}>{known[f.id] ? '✓ Known' : 'Mark known'}</span></span>
                      </button>
                    ))}
                  </div>
                  <button className="btn-primary w-full mt-3" onClick={() => setTaking({ id: 'sq' + studySet.id, title: 'Practice quiz — ' + studySet.topic, topic: studySet.topic, questions: studySet.questions, timeLimit: 15 })}>Take practice quiz</button>
                </Card>
              </>
            )}
          </>
        )}
        {tab === 'tutor' && <><h1 className="text-2xl font-extrabold">Tutor</h1><TutorChat topic={studySet ? studySet.topic : topic} chapterText={chapterText} /></>}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t no-print md:static md:mt-4 md:border md:rounded-2xl md:max-w-3xl md:mx-auto">
        <div className="grid grid-cols-4 max-w-3xl mx-auto">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`min-h-[56px] text-sm font-bold ${tab === k ? 'text-[var(--teal-dark)]' : 'text-[var(--muted)]'}`}>{label}</button>
          ))}
        </div>
      </nav>
    </div>
  )
}
