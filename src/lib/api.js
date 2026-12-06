// ClassTech AI — server API client.
// Server mode is ON only when VITE_API_URL is set. Without it the app
// stays in localStorage demo mode and nothing here is used.
export const API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
export const isServerMode = Boolean(API_URL)

const TOKEN_KEY = 'classtech-ai-token'

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || '' } catch (e) { return '' }
}
export function setToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token) } catch (e) {}
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY) } catch (e) {}
}

async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
  if (!isServerMode) throw new Error('Server mode is off — set VITE_API_URL to use the API.')
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = 'Bearer ' + token
  }
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (e) {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  let data = null
  try { data = await res.json() } catch (e) { /* non-JSON response */ }
  if (!res.ok) throw new Error((data && data.error) || `Server error (${res.status}).`)
  return data
}

export const get = (path, opts) => apiFetch(path, { ...opts, method: 'GET' })
export const post = (path, body, opts) => apiFetch(path, { ...opts, method: 'POST', body })

// 'demo' | 'checking' | 'connected' | 'unreachable'
export async function serverStatus() {
  if (!isServerMode) return 'demo'
  try {
    const h = await get('/api/health', { auth: false })
    return h && h.ok ? 'connected' : 'unreachable'
  } catch (e) {
    return 'unreachable'
  }
}

export async function health() {
  return get('/api/health', { auth: false })
}

export async function register({ name, email, password, role }) {
  const data = await post('/api/auth/register', { name, email, password, role }, { auth: false })
  if (data.token) setToken(data.token)
  return data
}

export async function login({ email, password }) {
  const data = await post('/api/auth/login', { email, password }, { auth: false })
  if (data.token) setToken(data.token)
  return data
}

export function logout() {
  clearToken()
}

// Server collections in the same shapes as src/lib/store.js state.
export async function getSync() {
  return get('/api/sync')
}

export async function postSync({ classes, quizzes, plans, studySets, attempts }) {
  return post('/api/sync', { classes, quizzes, plans, studySets, attempts })
}

export async function tutor(chapterText, question) {
  return post('/api/tutor', { chapterText, question })
}
