import React, { useState, useEffect, useRef } from 'react'
import AuthLayout from './components/AuthLayout.jsx'
import Landing from './components/Landing.jsx'
import StudentShell from './components/StudentShell.jsx'
import TeacherShell from './components/TeacherShell.jsx'
import { loadState, saveState, uid } from './lib/store.js'
import { GEMINI_ENABLED } from './lib/gemini.js'
import { isServerMode, serverStatus as checkServerStatus, login as apiLogin, register as apiRegister, getSync, postSync, getToken, clearToken } from './lib/api.js'

const T = {
  en: { login: 'Log in', register: 'Register', home: 'Home', quizzes: 'Quizzes', study: 'Study', tutor: 'Tutor', classes: 'My classes', results: 'Results', library: 'Library', create: 'Create' },
  ur: { login: 'لاگ ان', register: 'رجسٹر', home: 'ہوم', quizzes: 'کوئز', study: 'مطالعہ', tutor: 'ٹیوٹر', classes: 'کلاسیں', results: 'نتائج', library: 'لائبریری', create: 'بنائیں' },
}

export default function App() {
  const [state, setStateRaw] = useState(() => loadState())
  const [authError, setAuthError] = useState('')
  const [view, setView] = useState('landing') // 'landing' | 'auth' — homepage first, login behind a button
  // 'demo' | 'checking' | 'connected' | 'unreachable'
  const [serverState, setServerState] = useState(isServerMode ? 'checking' : 'demo')
  const user = state.users.find((u) => u.id === state.sessionUserId) || null
  const lang = user?.lang || 'en'
  const t = T[lang] || T.en

  // Sync guards: skip the first persist run (initial load), and skip the run
  // right after server data was applied, so we never echo it back in a loop.
  const skipFirstSyncRef = useRef(true)
  const applyingServerRef = useRef(false)
  const syncTimerRef = useRef(null)

  useEffect(() => { saveState(state) }, [state])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
  }, [lang])

  // (a) On mount, check the server health when VITE_API_URL is set.
  useEffect(() => {
    if (!isServerMode) return
    let alive = true
    checkServerStatus().then((s) => { if (alive) setServerState(s) })
    return () => { alive = false }
  }, [])

  // (c) Debounced persist to the server whenever state changes in server mode.
  useEffect(() => {
    if (!isServerMode) return
    if (skipFirstSyncRef.current) { skipFirstSyncRef.current = false; return }
    if (applyingServerRef.current) { applyingServerRef.current = false; return }
    if (!getToken()) return // no server session (e.g. local demo fallback) — nothing to sync
    clearTimeout(syncTimerRef.current)
    syncTimerRef.current = setTimeout(async () => {
      try {
        await postSync({
          classes: state.classes,
          quizzes: state.quizzes,
          plans: state.plans,
          studySets: state.studySets,
          attempts: state.attempts,
        })
      } catch (e) {
        // Server sync is best-effort: localStorage above still saves everything.
      }
    }, 800)
    return () => clearTimeout(syncTimerRef.current)
  }, [state])

  const update = (fn) => setStateRaw((s) => fn(s))
  const setLang = (l) => update((s) => ({ ...s, users: s.users.map((u) => (u.id === user.id ? { ...u, lang: l } : u)) }))

  // Merge a server user + server collections into local state. When the
  // server returns nothing yet, keep the seeded demo class/quiz, re-pointed
  // at the new server account so the teacher still sees their class.
  const applyServerData = (serverUser, serverData) => {
    applyingServerRef.current = true
    update((prev) => {
      const localUser = { id: serverUser.id, name: serverUser.name, email: serverUser.email, password: '', role: serverUser.role, lang: serverUser.lang || 'en' }
      const users = prev.users.some((u) => u.id === serverUser.id)
        ? prev.users.map((u) => (u.id === serverUser.id ? { ...u, ...localUser } : u))
        : [...prev.users, localUser]
      const empty = !serverData.classes?.length && !serverData.quizzes?.length && !serverData.plans?.length && !serverData.studySets?.length && !serverData.attempts?.length
      if (empty) {
        const remap = (id) =>
          ((id === 'u-teacher' && serverUser.role === 'teacher') || (id === 'u-student' && serverUser.role === 'student')) ? serverUser.id : id
        return {
          ...prev,
          users,
          sessionUserId: serverUser.id,
          classes: prev.classes.map((c) => ({ ...c, teacherId: remap(c.teacherId), students: c.students.map(remap) })),
          quizzes: prev.quizzes.map((q) => ({ ...q, teacherId: remap(q.teacherId) })),
          attempts: prev.attempts.map((a) => ({ ...a, studentId: remap(a.studentId) })),
        }
      }
      return {
        ...prev,
        users,
        sessionUserId: serverUser.id,
        classes: serverData.classes || [],
        quizzes: serverData.quizzes || [],
        plans: serverData.plans || [],
        studySets: serverData.studySets || [],
        attempts: serverData.attempts || [],
      }
    })
  }

  // The original localStorage auth — used in demo mode, and as the fallback
  // when the server cannot be reached.
  const localAuth = (mode, { name, email, password, role }) => {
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

  const onAuth = async (mode, { name, email, password, role }) => {
    if (!isServerMode) { localAuth(mode, { name, email, password, role }); return }
    // (b) Server mode: log in / register via the API first.
    try {
      const data = mode === 'login'
        ? await apiLogin({ email, password })
        : await apiRegister({ name, email, password, role })
      setServerState('connected')
      setAuthError('')
      const serverData = await getSync()
      applyServerData(data.user, serverData)
    } catch (e) {
      const msg = String((e && e.message) || e)
      const unreachable = msg.includes('Could not reach the server') || msg.includes('Database is not connected')
      if (unreachable) {
        // Server unreachable: fall back to localStorage auth, with a note.
        setServerState('unreachable')
        clearToken()
        setAuthError('Server unreachable — signed in on this device only (demo mode).')
        localAuth(mode, { name, email, password, role })
        return
      }
      clearToken()
      setAuthError(msg)
    }
  }
  const onLogout = () => { clearToken(); update((s) => ({ ...s, sessionUserId: null })); setView('landing') }
  const onDemoLogin = async (role) => {
    const email = role === 'teacher' ? 'teacher@demo.pk' : 'student@demo.pk'
    if (isServerMode) {
      // Try the demo account on the server first; it may not exist there,
      // in which case fall back to the local demo account below.
      try {
        const data = await apiLogin({ email, password: 'demo123' })
        setServerState('connected')
        setAuthError('')
        const serverData = await getSync()
        applyServerData(data.user, serverData)
        return
      } catch (e) {
        clearToken()
      }
    }
    const found = state.users.find((u) => u.email.toLowerCase() === email && u.password === 'demo123')
    if (found) { setAuthError(''); update((s) => ({ ...s, sessionUserId: found.id })) }
    else { setAuthError('Demo account not found.'); setView('auth') }
  }

  // (d) Status line shown in the auth view and passed to Landing.
  const statusText =
    serverState === 'connected' ? 'Server connected — data is saved on the server'
    : serverState === 'unreachable' ? 'Server unreachable — data saved on this device only'
    : serverState === 'checking' ? 'Checking server…'
    : 'Demo mode — data saved on this device only'
  const statusCls = serverState === 'connected' ? 'text-green-700' : 'text-amber-700'

  if (!user) {
    if (view === 'auth') {
      return (
        <div>
          <div className="text-center pt-3 no-print">
            <button onClick={() => setView('landing')} className="text-sm font-bold text-[var(--teal-dark)]">← Back to homepage</button>
          </div>
          <div className="text-center text-xs text-[var(--muted)] pt-2 no-print">ClassTech AI · Web app — works on phone and laptop · {GEMINI_ENABLED ? 'Gemini mode' : 'Demo mode — no API key needed'}</div>
          <div className={`text-center text-xs font-bold pt-1 no-print ${statusCls}`}>{serverState === 'connected' ? '● ' : '● '}{statusText}</div>
          <AuthLayout t={t} onAuth={onAuth} error={authError} />
        </div>
      )
    }
    return <Landing onLogin={() => setView('auth')} onRegister={() => setView('auth')} onDemoLogin={onDemoLogin} serverStatus={serverState} />
  }
  if (user.role === 'teacher') {
    return <TeacherShell user={user} state={state} update={update} onLogout={onLogout} lang={lang} setLang={setLang} t={t} />
  }
  return <StudentShell user={user} state={state} update={update} onLogout={onLogout} lang={lang} setLang={setLang} t={t} />
}
