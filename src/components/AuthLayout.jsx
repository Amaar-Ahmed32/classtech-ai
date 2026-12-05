import React, { useState } from 'react'
import { Card, Field, inputCls } from './ui.jsx'

export default function AuthLayout({ t, onAuth, error }) {
  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-4">
          <div className="text-3xl font-extrabold text-[var(--teal-dark)]">ClassTech AI</div>
          <p className="text-sm text-[var(--muted)]">Class + Technology — AI that makes teaching and learning easier.<br />One login — Teacher or Student</p>
        </div>
        <Card>
          <div className="flex gap-2 mb-4">
            {['login', 'register'].map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`flex-1 min-h-[44px] rounded-xl font-bold capitalize ${mode === m ? 'bg-[var(--teal)] text-white' : 'bg-gray-100'}`}>{m === 'login' ? t.login : t.register}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[
              { r: 'teacher', title: 'Teacher', desc: 'Make lesson plans & quizzes' },
              { r: 'student', title: 'Student', desc: 'Study, practise & ask the tutor' },
            ].map((c) => (
              <button key={c.r} type="button" onClick={() => setRole(c.r)}
                className={`p-3 rounded-2xl border-2 text-left ${role === c.r ? 'border-[var(--teal)] bg-[var(--teal-tint)]' : 'border-[var(--line)] bg-white'}`}>
                <div className="font-bold">{c.title}</div>
                <div className="text-xs text-[var(--muted)]">{c.desc}</div>
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--muted)] mb-3">Role cannot be changed later — the server enforces it.</p>
          <form onSubmit={(e) => { e.preventDefault(); onAuth(mode, { name, email, password, role }) }} className="space-y-3">
            {mode === 'register' && (
              <Field label="Full name"><input className={inputCls()} value={name} onChange={(e) => setName(e.target.value)} required /></Field>
            )}
            <Field label="Email"><input type="email" className={inputCls()} value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
            <Field label="Password"><input type="password" className={inputCls()} value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
            {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-2">{error}</p>}
            <button className="btn-primary w-full">{mode === 'login' ? `Log in as ${role === 'teacher' ? 'Teacher' : 'Student'}` : 'Create account'}</button>
          </form>
          <div className="mt-4 text-xs text-[var(--muted)] bg-gray-50 rounded-xl p-3">
            Demo accounts — Teacher: teacher@demo.pk / demo123 · Student: student@demo.pk / demo123
          </div>
        </Card>
      </div>
    </div>
  )
}
