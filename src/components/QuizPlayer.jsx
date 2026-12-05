import React, { useState, useEffect } from 'react'
import { Card, ProgressBar, Tag } from './ui.jsx'

export default function QuizPlayer({ quiz, onSubmit, onExit }) {
  const questions = quiz.questions || []
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState(() => {
    try { return JSON.parse(localStorage.getItem('classtech-quiz-' + quiz.id) || '{}') } catch (e) { return {} }
  })
  const [hintsUsed, setHintsUsed] = useState({})
  const [secondsLeft, setSecondsLeft] = useState((quiz.timeLimit || 20) * 60)
  useEffect(() => {
    localStorage.setItem('classtech-quiz-' + quiz.id, JSON.stringify(answers))
  }, [answers, quiz.id])
  useEffect(() => {
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  if (!questions.length) return <Card><p>No questions in this quiz yet.</p></Card>
  const q = questions[idx]
  const mm = Math.floor(secondsLeft / 60), ss = String(secondsLeft % 60).padStart(2, '0')
  const hint = hintsUsed[q.id] || 0
  return (
    <Card className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-2">
        <button onClick={onExit} className="text-sm font-bold">✕ Close</button>
        <span className="text-sm font-bold">{quiz.title}</span>
        <Tag tone="amber">⏱ {mm}:{ss} · Autosaved</Tag>
      </div>
      <ProgressBar value={idx + 1} max={questions.length} />
      <div className="flex gap-1 my-3 flex-wrap">
        {questions.map((qq, i) => (
          <button key={qq.id} onClick={() => setIdx(i)} className={`w-8 h-8 rounded-lg text-xs font-bold ${i === idx ? 'bg-[var(--teal)] text-white' : answers[qq.id] !== undefined ? 'bg-[var(--teal-tint)]' : 'bg-gray-100'}`}>{i + 1}</button>
        ))}
      </div>
      <p className="text-xs text-[var(--muted)]">Question {idx + 1} of {questions.length} · {q.difficulty || 'Mixed'}</p>
      <h3 className="text-lg font-bold my-3">{q.question}</h3>
      <div className="space-y-2">
        {q.options.map((opt, i) => (
          <button key={i} onClick={() => setAnswers({ ...answers, [q.id]: i })}
            className={`w-full min-h-[48px] text-left px-4 rounded-xl border font-semibold ${answers[q.id] === i ? 'border-[var(--teal)] bg-[var(--teal-tint)]' : 'border-[var(--line)] bg-white'}`}>
            {String.fromCharCode(65 + i)}. {opt}
          </button>
        ))}
      </div>
      <div className="hint-box rounded-xl p-3 mt-4">
        <div className="text-xs font-bold text-[var(--amber)]">HINT {Math.min(hint + 1, 2)} OF 2 — never the answer</div>
        {hint === 0 && <p className="text-sm mt-1">Think about the definition and the key steps first.</p>}
        {hint >= 1 && <p className="text-sm mt-1">Hint: re-read the explanation of this topic in your summary, then choose the option that matches it.</p>}
        <button disabled={hint >= 2} onClick={() => setHintsUsed({ ...hintsUsed, [q.id]: hint + 1 })} className="mt-2 text-sm font-bold underline disabled:opacity-40">Use a hint ({2 - hint} left)</button>
      </div>
      <div className="flex gap-2 mt-4 no-print">
        <button disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="flex-1 min-h-[48px] rounded-xl border font-bold disabled:opacity-40">← Back</button>
        {idx < questions.length - 1
          ? <button onClick={() => setIdx(idx + 1)} className="btn-primary flex-1">Next question →</button>
          : <button onClick={() => onSubmit(answers)} className="btn-primary flex-1">Submit quiz</button>}
      </div>
    </Card>
  )
}
