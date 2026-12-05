import React from 'react'
import { Card, ScoreRing, Tag } from './ui.jsx'
import { weakTopicFrom } from '../lib/generator.js'

export default function ResultSummary({ quiz, answers, onPractice, onReview, onExit }) {
  const questions = quiz.questions || []
  let score = 0
  questions.forEach((q) => { if (answers[q.id] === q.answer) score += 1 })
  const weak = weakTopicFrom(questions, answers)
  const pct = questions.length ? Math.round((score / questions.length) * 100) : 0
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card className="text-center">
        <ScoreRing score={score} total={questions.length} />
        <h3 className="text-xl font-extrabold mt-2">{pct >= 70 ? 'Great work!' : pct >= 50 ? 'Good effort — keep going!' : 'Keep practising — you can improve!'}</h3>
        <p className="text-sm text-[var(--muted)]">You scored {score} out of {questions.length} ({pct}%).</p>
        <div className="flex gap-1 justify-center my-3 flex-wrap">
          {questions.map((q, i) => (
            <span key={q.id} title={q.question} className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-sm font-bold ${answers[q.id] === q.answer ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {answers[q.id] === q.answer ? '✓' : '✕'}
            </span>
          ))}
        </div>
      </Card>
      <Card>
        <div className="font-bold mb-1">What to fix</div>
        <p className="text-sm">Weak topic: <b>{weak}</b>. Re-read that section in your summary, then practise 5 questions on it.</p>
        {pct < 70 && (
          <div className="hint-box rounded-xl p-3 mt-3">
            <b>Recovery plan:</b> 1) Re-read the summary section on {weak}. 2) Flip those flashcards. 3) Practise 5 questions below — easier first, then harder.
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2 mt-3 no-print">
          <button onClick={onPractice} className="btn-primary flex-1">Practise 5 questions on {weak}</button>
          <button onClick={onReview} className="flex-1 min-h-[48px] rounded-xl border font-bold">Review answers</button>
          <button onClick={onExit} className="flex-1 min-h-[48px] rounded-xl border font-bold">Back to Home</button>
        </div>
      </Card>
      <Card>
        <div className="font-bold mb-2">Review answers <Tag tone="teal">explanations unlocked after submit</Tag></div>
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={q.id} className="border-b pb-2">
              <p className="text-sm font-semibold">{i + 1}. {q.question}</p>
              <p className="text-sm">Your answer: <b>{answers[q.id] !== undefined ? q.options[answers[q.id]] : 'Not answered'}</b> {answers[q.id] === q.answer ? '✓ Correct' : `✕ Correct: ${q.options[q.answer]}`}</p>
              <p className="text-xs text-[var(--muted)]">{q.explanation}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
