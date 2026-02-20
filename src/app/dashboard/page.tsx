'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import ScoreRing from '@/components/ui/ScoreRing'
import { getLogs, getProducts, seedDefaultProducts } from '@/lib/storage'
import { calculateSkinScore, getStreakCount, checkAlerts } from '@/lib/skinScore'
import type { DailyLog, Product } from '@/types'
import { format } from 'date-fns'

const AM_STEPS = ['Cleanser', 'Toner (optional)', 'Serum', 'Moisturizer', 'SPF']
const PM_STEPS = ['Cleanser', 'Treatment / Retinol', 'Serum', 'Moisturizer']

const CARD: React.CSSProperties = { background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 18, padding: 18 }
const LABEL: React.CSSProperties = { fontSize: 10, color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.09em' }

export default function Dashboard() {
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [amPm, setAmPm] = useState<'AM' | 'PM'>('AM')
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    seedDefaultProducts()
    setLogs(getLogs())
    setProducts(getProducts())
    setMounted(true)
    const h = new Date().getHours()
    if (h >= 17) setAmPm('PM')
  }, [])

  if (!mounted) return null

  const today = format(new Date(), 'yyyy-MM-dd')
  const todayLog = logs.find((l) => l.log_date === today)
  const latestScore = todayLog ? calculateSkinScore(todayLog) : null
  const streak = getStreakCount(logs)
  const alerts = checkAlerts(logs, products)
  const activeProducts = products.filter((p) => p.status === 'active')
  const weeklyLogs = logs.slice(0, 7)
  const weeklyAvg = weeklyLogs.length
    ? Math.round(weeklyLogs.reduce((s, l) => s + calculateSkinScore(l), 0) / weeklyLogs.length)
    : null

  const steps = amPm === 'AM' ? AM_STEPS : PM_STEPS
  const doneCount = steps.filter((_, i) => checked[`${amPm}-${i}`]).length
  const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0
  const h = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fade-up">
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', marginBottom: 3 }}>{greeting} ✨</p>
        <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-playfair)', color: '#f5f0e8', letterSpacing: '-0.02em', lineHeight: 1.1 }}>Your Skin Today</h1>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.28)', fontFamily: 'var(--font-dm)', marginTop: 4 }}>{format(new Date(), 'EEEE, MMMM d')}</p>
      </div>

      <div className="fade-up s1" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12 }}>
        <div style={{ ...CARD, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '18px 16px' }}>
          {latestScore !== null ? (
            <>
              <ScoreRing score={latestScore} size={108} stroke={9} />
              <p style={LABEL}>Today</p>
            </>
          ) : (
            <div style={{ width: 108, height: 108, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <span style={{ fontSize: 28 }}>📋</span>
              <Link href="/log" style={{ fontSize: 10, color: '#c4a882', textDecoration: 'none', fontFamily: 'var(--font-dm)', textAlign: 'center', lineHeight: 1.4 }}>Log today to see score</Link>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {[
            { label: '🔥 Streak', val: `${streak} day${streak !== 1 ? 's' : ''}`, color: '#e8c87a' },
            { label: '📊 Weekly Avg', val: weeklyAvg ? `${weeklyAvg}/100` : '—', color: '#94b4c0' },
            { label: '🧴 Active Products', val: String(activeProducts.length), color: '#8db5a0' },
          ].map((s) => (
            <div key={s.label} style={{ ...CARD, padding: '11px 14px' }}>
              <p style={LABEL}>{s.label}</p>
              <p style={{ fontSize: 19, fontWeight: 700, color: s.color, fontFamily: 'var(--font-playfair)', marginTop: 2 }}>{s.val}</p>
            </div>
          ))}
        </div>
      </div>

      {alerts.map((a, i) => (
        <div key={i} className="fade-up s2" style={{ display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 14, background: a.type === 'alert' ? 'rgba(212,134,122,0.12)' : 'rgba(232,200,122,0.1)', border: `1px solid ${a.type === 'alert' ? 'rgba(212,134,122,0.3)' : 'rgba(232,200,122,0.28)'}` }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>{a.type === 'alert' ? '🚨' : '⚠️'}</span>
          <p style={{ fontSize: 12, lineHeight: 1.55, color: a.type === 'alert' ? '#d4867a' : '#e8c87a', fontFamily: 'var(--font-dm)' }}>{a.msg}</p>
        </div>
      ))}

      <div className="fade-up s3" style={CARD}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)' }}>Today&apos;s Routine</h3>
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.07)', borderRadius: 8, padding: 2 }}>
            {(['AM', 'PM'] as const).map((t) => (
              <button key={t} onClick={() => setAmPm(t)} style={{ padding: '4px 13px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-dm)', transition: 'all 0.2s', background: amPm === t ? 'rgba(196,168,130,0.32)' : 'transparent', color: amPm === t ? '#c4a882' : 'rgba(255,255,255,0.28)' }}>{t}</button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.08)' }}>
            <div style={{ height: '100%', width: `${pct}%`, borderRadius: 3, background: 'linear-gradient(90deg, #c4a882, #8db5a0)', transition: 'width 0.4s ease' }} />
          </div>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#c4a882', fontFamily: 'var(--font-dm)', minWidth: 30 }}>{pct}%</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step, i) => {
            const key = `${amPm}-${i}`
            const done = !!checked[key]
            return (
              <button key={key} onClick={() => setChecked((p) => ({ ...p, [key]: !p[key] }))} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 13px', borderRadius: 11, cursor: 'pointer', border: `1px solid ${done ? 'rgba(141,181,160,0.28)' : 'rgba(255,255,255,0.06)'}`, background: done ? 'rgba(141,181,160,0.1)' : 'rgba(255,255,255,0.03)', transition: 'all 0.18s', textAlign: 'left' }}>
                <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${done ? '#8db5a0' : 'rgba(255,255,255,0.2)'}`, background: done ? '#8db5a0' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.18s' }}>
                  {done && <span style={{ fontSize: 10, fontWeight: 700, color: '#1a1a1a' }}>✓</span>}
                </div>
                <span style={{ fontSize: 13, color: done ? 'rgba(255,255,255,0.38)' : '#f5f0e8', textDecoration: done ? 'line-through' : 'none', fontFamily: 'var(--font-dm)', transition: 'all 0.18s' }}>Step {i + 1}: {step}</span>
              </button>
            )
          })}
        </div>
      </div>

      {!todayLog && (
        <Link href="/log" className="fade-up s4" style={{ display: 'block', textAlign: 'center', padding: '15px 0', borderRadius: 16, background: 'linear-gradient(135deg, #c4a882, #a88860)', color: '#1a1a1a', fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-dm)', textDecoration: 'none', boxShadow: '0 4px 20px rgba(196,168,130,0.28)', transition: 'opacity 0.2s' }}>
          📝 Log Today&apos;s Skin
        </Link>
      )}

      <a href="https://buymeacoffee.com/brianm2624" target="_blank" rel="noopener noreferrer" className="fade-up s5" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 0', borderRadius: 14, textDecoration: 'none', marginBottom: 4, background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.22)', transition: 'opacity 0.2s' }}>
        <span style={{ fontSize: 18 }}>☕</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#FFD54F', fontFamily: 'var(--font-dm)' }}>Buy me a coffee</span>
      </a>
    </div>
  )
}
