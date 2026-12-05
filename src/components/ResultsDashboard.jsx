import React from 'react'
import { Card, Tag } from './ui.jsx'

export default function ResultsDashboard({ quiz, attempts }) {
  const questions = quiz.questions || []
  const perQ = questions.map((q) => {
    const tries = attempts.filter((a) => a.quizId === quiz.id)
    const correct = tries.filter((a) => a.answers && a.answers[q.id] === q.answer).length
    return { q, pct: tries.length ? Math.round((correct / tries.length) * 100) : 0 }
  })
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length) : 0
  const weak = perQ.filter((x) => x.pct < 55)
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <Card><div className="text-2xl font-extrabold">{attempts.length}</div><div className="text-xs text-[var(--muted)]">Submitted</div></Card>
        <Card><div className="text-2xl font-extrabold">{avg}%</div><div className="text-xs text-[var(--muted)]">Class average</div></Card>
        <Card><div className="text-2xl font-extrabold">{weak.length}</div><div className="text-xs text-[var(--muted)]">Weak questions</div></Card>
      </div>
      <Card>
        <div className="font-bold mb-2">Heat strip — % of students who got each question right</div>
        <div className="flex flex-wrap gap-2">
          {perQ.map((x, i) => (
            <div key={x.q.id} title={x.q.question} className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center text-xs font-bold ${x.pct >= 75 ? 'bg-green-100 text-green-800' : x.pct >= 55 ? 'bg-[var(--amber-tint)] text-[var(--amber)]' : 'bg-red-100 text-red-800'}`}>
              <span>Q{i + 1}</span><span>{x.pct}%</span>
            </div>
          ))}
          {!perQ.length && <p className="text-sm text-[var(--muted)]">No attempts yet.</p>}
        </div>
      </Card>
      <Card>
        <div className="font-bold mb-2">Teaching signal</div>
        {weak.length
          ? <p className="text-sm">{weak.length} question(s) below 55%. Next lesson: re-teach {quiz.topic} — focus on the weak questions, then assign a 5-question practice quiz.</p>
          : <p className="text-sm">No weak questions yet — the class is doing well on {quiz.topic}.</p>}
        <button onClick={() => window.print()} className="mt-3 min-h-[44px] px-4 rounded-xl border font-bold no-print">Export PDF (Print)</button>
      </Card>
      <Card>
        <div className="font-bold mb-2">Student list</div>
        {attempts.length ? attempts.map((a) => (
          <div key={a.id} className="flex justify-between py-2 border-b text-sm">
            <span>{a.studentName || 'Student'}</span>
            <span><b>{a.score}/{questions.length}</b> <Tag tone={a.score / Math.max(1, questions.length) >= 0.7 ? 'green' : 'amber'}>{a.score / Math.max(1, questions.length) >= 0.7 ? 'Submitted' : 'Needs help'}</Tag></span>
          </div>
        )) : <p className="text-sm text-[var(--muted)]">No submissions yet. Share the class code so students can join and take the quiz.</p>}
      </Card>
    </div>
  )
}
