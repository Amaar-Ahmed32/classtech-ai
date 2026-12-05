import React, { useState, useEffect } from 'react'
import AuthLayout from './components/AuthLayout.jsx'
import StudentShell from './components/StudentShell.jsx'
import TeacherShell from './components/TeacherShell.jsx'
import { loadState, saveState, uid } from './lib/store.js'
import { GEMINI_ENABLED } from './lib/gemini.js'

const T = {
  en: { login: 'Log in', register: 'Register', home: 'Home', quizzes: 'Quizzes', study: 'Study', tutor: 'Tutor', classes: 'My classes', results: 'Results', library: 'Library', create: 'Create' },
  ur: { login: 'لاگ ان', register: 'رجسٹر', home: 'ہوم', quizzes: 'کوئز', study: 'مطالعہ', tutor: 'ٹیوٹر', classes: 'کلاسیں', results: 'نتائج', library: 'لائبریری', create: 'بنائیں' },
}

export default function App() {
  const [state, setStateRaw] = useState(() => loadState())
  const [authError, setAuthError] = useState('')
  const user = state.users.find((u) => u.id === state.sessionUserId) || null
  const lang = user?.lang || 'en'
  const t = T[lang] || T.en

  useEffect(() => { saveState(state) }, [state])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
  }, [lang])

  const update = (fn) => setStateRaw((s) => fn(s))
  const setLang = (l) => update((s) => ({ ...s, users: s.users.map((u) => (u.id === user.id ? { ...u, lang: l } : u)) }))

  const onAuth = (mode, { name, email, password, role }) => {
    const em = email.trim().toLowerCase()
    if (mode === 'login') {
      const found = state.users.find((u) => u.email.toLowerCase() === em && u.password === password)
      if (!found) { setAuthError('Wrong email or password. Try the demo accounts on this page.'); return }
      setAuthError('')
      update((s) => ({ ...s, sessionUserId: found.id }))
    } else {
      if (state.users.some((u) => u.email.toLowerCase() === em)) { setAuthError('An account with this email already exists — log in instead.'); return }
      const nu = { id: uid(), name: name.trim() || 'New User', email: em, password, role, lang: 'en' }
      setAuthError('')
      update((s) => ({ ...s, users: [...s.users, nu], sessionUserId: nu.id }))
    }
  }
  const onLogout = () => update((s) => ({ ...s, sessionUserId: null }))

  if (!user) {
    return (
      <div>
        <div className="text-center text-xs text-[var(--muted)] pt-3 no-print">ClassTech AI · Web app — works on phone and laptop · {GEMINI_ENABLED ? 'Gemini mode' : 'Demo mode — no API key needed'}</div>
        <AuthLayout t={t} onAuth={onAuth} error={authError} />
      </div>
    )
  }
  if (user.role === 'teacher') {
    return <TeacherShell user={user} state={state} update={update} onLogout={onLogout} lang={lang} setLang={setLang} t={t} />
  }
  return <StudentShell user={user} state={state} update={update} onLogout={onLogout} lang={lang} setLang={setLang} t={t} />
}
