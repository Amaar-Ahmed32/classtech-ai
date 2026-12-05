// Gemini mode: activates only when VITE_GEMINI_API_KEY is set.
// Otherwise the app uses the local generator (demo mode) — no key required.
const KEY = import.meta.env.VITE_GEMINI_API_KEY || ''
export const GEMINI_ENABLED = Boolean(KEY)
const URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export async function generateWithGemini(prompt, fallbackFn) {
  if (!GEMINI_ENABLED) return { mode: 'demo', data: fallbackFn() }
  try {
    const res = await fetch(URL + '?key=' + KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt + '\n\nReply with JSON only, no markdown fences.' }] }],
        generationConfig: { temperature: 0.7 },
      }),
    })
    if (!res.ok) throw new Error('Gemini HTTP ' + res.status)
    const json = await res.json()
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''
    const cleaned = text.replace(/```json|```/g, '').trim()
    return { mode: 'gemini', data: JSON.parse(cleaned) }
  } catch (e) {
    return { mode: 'demo', data: fallbackFn(), geminiError: String(e && e.message ? e.message : e) }
  }
}
