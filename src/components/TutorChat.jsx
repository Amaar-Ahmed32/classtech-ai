import React, { useState } from 'react'
import { Card, Tag } from './ui.jsx'
import { tutorAnswer } from '../lib/generator.js'

export default function TutorChat({ topic, chapterText }) {
  const [messages, setMessages] = useState([
    { from: 'ai', text: `Ask me anything about ${topic || 'this chapter'} — I answer only from this chapter.`, citation: `Chapter: ${topic || '—'}` },
  ])
  const [input, setInput] = useState('')
  const [lang, setLang] = useState('en')
  const send = (text) => {
    const q = (text || input).trim()
    if (!q) return
    const res = tutorAnswer(q, topic, chapterText)
    setMessages([
      ...messages,
      { from: 'you', text: q },
      { from: 'ai', text: res.answer, citation: res.citation, refused: res.refused },
    ])
    setInput('')
  }
  return (
    <Card>
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold">Ask Tutor</h3>
        <Tag tone="teal">This chapter only</Tag>
      </div>
      <div className="space-y-2 max-h-72 overflow-auto">
        {messages.map((m, i) => (
          <div key={i} className={`p-3 rounded-2xl text-sm ${m.from === 'you' ? 'bg-[var(--teal-tint)] ml-8' : 'bg-gray-50 mr-8'} ${m.refused ? 'border border-amber-300' : ''}`}>
            <p className={lang === 'ur' && m.from === 'ai' ? 'urdu' : ''}>{m.text}</p>
            {m.citation && <span className="inline-block mt-1 text-[11px] font-bold bg-white border rounded-full px-2 py-0.5">📖 {m.citation}</span>}
            {m.from === 'ai' && !m.refused && (
              <div className="flex gap-2 mt-2">
                <button onClick={() => setLang('ur')} className="text-xs font-bold underline">Explain in Urdu</button>
                <button onClick={() => setMessages([...messages, { from: 'ai', text: `Example: think of ${topic || 'this topic'} like something you see every day — the steps are the same, only the details change.`, citation: `Chapter: ${topic || '—'}` }])} className="text-xs font-bold underline">Give an example</button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 my-2">
        {['What is ' + (topic || 'this topic') + '?', 'Explain ' + (topic || 'this topic') + ' in simple words'].map((s) => (
          <button key={s} onClick={() => send(s)} className="text-xs font-semibold bg-gray-100 rounded-full px-3 py-2">{s}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="flex-1 min-h-[48px] rounded-xl border px-3" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Ask in English, Urdu or a mix…" />
        <button onClick={() => send()} className="btn-primary px-5">Ask</button>
      </div>
      <p className="text-xs text-[var(--muted)] mt-2">The tutor answers only from this chapter. Out-of-chapter questions get a polite refusal.</p>
    </Card>
  )
}
