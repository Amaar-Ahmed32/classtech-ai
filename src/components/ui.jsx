import React from 'react'

export function Card({ children, className = '' }) {
  return <div className={`card p-4 ${className}`}>{children}</div>
}
export function Chip({ on, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`min-h-[44px] px-4 rounded-full border text-sm font-semibold ${on ? 'chip-on' : 'bg-white border-[var(--line)]'}`}>
      {children}
    </button>
  )
}
export function Tag({ children, tone = '' }) {
  const tones = { amber: 'bg-[var(--amber-tint)] text-[var(--amber)]', teal: 'bg-[var(--teal-tint)] text-[var(--teal-dark)]', green: 'bg-green-100 text-green-800', red: 'bg-red-100 text-red-800' }
  return <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${tones[tone] || 'bg-gray-100 text-gray-700'}`}>{children}</span>
}
export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-[var(--muted)] mb-1">{label}</span>
      {children}
    </label>
  )
}
export function inputCls() {
  return 'w-full min-h-[48px] rounded-xl border border-[var(--line)] bg-white px-3 text-[15px] outline-none focus:ring-2 focus:ring-[var(--teal)]'
}
export function ScoreRing({ score, total, size = 110 }) {
  const pct = total ? Math.round((score / total) * 100) : 0
  const r = 44, c = 2 * Math.PI * r
  const color = pct >= 70 ? '#15803d' : pct >= 50 ? '#b45309' : '#b91c1c'
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 110 110">
        <circle cx="55" cy="55" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle cx="55" cy="55" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} transform="rotate(-90 55 55)" />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-extrabold">{score}/{total}</div>
        <div className="text-xs text-[var(--muted)]">{pct}%</div>
      </div>
    </div>
  )
}
export function ProgressBar({ value, max }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className="h-2.5 rounded-full bg-gray-200 overflow-hidden">
      <div className="h-full bg-[var(--teal)]" style={{ width: pct + '%' }} />
    </div>
  )
}
