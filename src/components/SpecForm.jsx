import React from 'react'
import { Chip, Field, inputCls, Card } from './ui.jsx'
import { BOARDS } from '../lib/store.js'

const PRESETS = {
  'Board-exam paper': { mcqCount: 50, difficulty: 'Difficult', types: ['MCQ', 'Short'], timeLimit: 60 },
  'Quick 10-min quiz': { mcqCount: 10, difficulty: 'Easy', types: ['MCQ'], timeLimit: 10 },
  'Revision test': { mcqCount: 25, difficulty: 'Mixed', types: ['MCQ', 'Short', 'True/False'], timeLimit: 30 },
  Custom: null,
}

export default function SpecForm({ spec, setSpec }) {
  const [preset, setPreset] = React.useState('Board-exam paper')
  const [showMore, setShowMore] = React.useState(false)
  const applyPreset = (name) => {
    setPreset(name)
    if (PRESETS[name]) setSpec({ ...spec, ...PRESETS[name] })
  }
  const toggleType = (ty) => {
    const types = spec.types.includes(ty) ? spec.types.filter((x) => x !== ty) : [...spec.types, ty]
    setSpec({ ...spec, types })
  }
  const set = (k, v) => setSpec({ ...spec, [k]: v })
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold mb-2">Start with a preset</div>
        <div className="flex flex-wrap gap-2">
          {Object.keys(PRESETS).map((p) => (
            <Chip key={p} on={preset === p} onClick={() => applyPreset(p)}>{p}</Chip>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Field label="Subject"><input className={inputCls()} value={spec.subject} onChange={(e) => set('subject', e.target.value)} /></Field>
        <Field label="Class (1–12)"><input type="number" min="1" max="12" className={inputCls()} value={spec.classNo} onChange={(e) => set('classNo', e.target.value)} /></Field>
        <Field label="Period (minutes)"><input type="number" className={inputCls()} value={spec.period} onChange={(e) => set('period', e.target.value)} /></Field>
        <Field label="Board">
          <select className={inputCls()} value={spec.board} onChange={(e) => set('board', e.target.value)}>
            {BOARDS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Language">
          <select className={inputCls()} value={spec.language} onChange={(e) => set('language', e.target.value)}>
            <option>English</option><option>Urdu</option>
          </select>
        </Field>
        <Field label="Time limit (minutes)"><input type="number" className={inputCls()} value={spec.timeLimit} onChange={(e) => set('timeLimit', e.target.value)} /></Field>
      </div>
      <Field label="Topic / Chapter"><input className={inputCls()} value={spec.topic} onChange={(e) => set('topic', e.target.value)} placeholder="e.g. Photosynthesis" /></Field>
      <button type="button" className="text-sm font-bold text-[var(--teal-dark)] underline" onClick={() => setShowMore(!showMore)}>
        {showMore ? 'Hide more options ▲' : 'More options — count, difficulty, types, focus ▼'}
      </button>
      {showMore && (
        <div className="space-y-3 border rounded-2xl p-3 bg-gray-50">
          <div>
            <div className="text-sm font-bold mb-2">Number of MCQs</div>
            <div className="flex flex-wrap gap-2">{[10, 25, 50, 100].map((n) => <Chip key={n} on={Number(spec.mcqCount) === n} onClick={() => set('mcqCount', n)}>{n}</Chip>)}</div>
          </div>
          <div>
            <div className="text-sm font-bold mb-2">Difficulty</div>
            <div className="flex flex-wrap gap-2">{['Easy', 'Medium', 'Difficult', 'Mixed'].map((d) => <Chip key={d} on={spec.difficulty === d} onClick={() => set('difficulty', d)}>{d}</Chip>)}</div>
          </div>
          <div>
            <div className="text-sm font-bold mb-2">Question types</div>
            <div className="flex flex-wrap gap-2">{['MCQ', 'Short', 'True/False', 'Fill in the blank'].map((ty) => <Chip key={ty} on={spec.types.includes(ty)} onClick={() => toggleType(ty)}>{ty}</Chip>)}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Marks per question"><input type="number" className={inputCls()} value={spec.marksPerQ} onChange={(e) => set('marksPerQ', e.target.value)} /></Field>
            <Field label="Focus sub-topic"><input className={inputCls()} value={spec.focus} onChange={(e) => set('focus', e.target.value)} placeholder="e.g. only the process, not definitions" /></Field>
          </div>
          <Field label="Custom instruction for the AI"><textarea className={inputCls()} rows="2" value={spec.custom} onChange={(e) => set('custom', e.target.value)} placeholder="e.g. Make it board-exam style, include diagram-based questions" /></Field>
        </div>
      )}
      <Card className="bg-[var(--teal-tint)]">
        <div className="text-xs font-bold text-[var(--teal-dark)] mb-1">LIVE SUMMARY</div>
        <p className="text-sm">{spec.mcqCount} MCQs · {spec.difficulty} · {spec.types.join(', ') || 'no types'} · {spec.marksPerQ} mark each · {spec.timeLimit} min · Class {spec.classNo} · {spec.board} · {spec.language}{spec.focus ? ` · Focus: ${spec.focus}` : ''}</p>
        <p className="text-xs text-[var(--muted)] mt-1">AI draft. You review before sharing.</p>
      </Card>
    </div>
  )
}
