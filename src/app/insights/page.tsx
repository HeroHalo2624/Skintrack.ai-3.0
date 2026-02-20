'use client'

import { useState, useEffect } from 'react'
import SkinChart from '@/components/charts/SkinChart'
import { getLogs, getProducts } from '@/lib/storage'
import { calculateSkinScore } from '@/lib/skinScore'
import type { DailyLog, AIInsight } from '@/types'
import { format } from 'date-fns'

const METRICS = ['score', 'acne', 'oiliness', 'dryness', 'redness', 'irritation']
const M_COLORS: Record<string, string> = { score: '#c4a882', acne: '#d4867a', oiliness: '#94b4c0', dryness: '#e8c87a', redness: '#d49a8a', irritation: '#b89bbf' }
const SEV: Record<string, { bg: string; border: string; color: string; icon: string }> = {
  positive: { bg: 'rgba(141,181,160,0.1)', border: 'rgba(141,181,160,0.28)', color: '#8db5a0', icon: '📈' },
  warning:  { bg: 'rgba(232,200,122,0.1)', border: 'rgba(232,200,122,0.28)', color: '#e8c87a', icon: '⚠️' },
  alert:    { bg: 'rgba(212,134,122,0.1)', border: 'rgba(212,134,122,0.28)', color: '#d4867a', icon: '🚨' },
  neutral:  { bg: 'rgba(196,168,130,0.1)', border: 'rgba(196,168,130,0.28)', color: '#c4a882', icon: '💡' },
}
const CARD: React.CSSProperties = { background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 18, padding: 18 }

function generateLocalInsights(logs: DailyLog[]): AIInsight[] {
  if (!logs.length) return []
  const sorted = [...logs].sort((a, b) => new Date(a.log_date).getTime() - new Date(b.log_date).getTime())
  const first = sorted[0], last = sorted[sorted.length - 1]
  const delta = calculateSkinScore(last) - calculateSkinScore(first)
  const avgAcne = logs.reduce((s, l) => s + l.acne, 0) / logs.length
  const avgIrritation = logs.reduce((s, l) => s + l.irritation, 0) / logs.length
  const insights: AIInsight[] = []

  if (delta > 5) insights.push({ type: 'trend', title: 'Positive Progress Detected', body: `Your skin score improved by ${delta} points over your tracked period. Keep up the consistency — your routine is working!`, severity: 'positive' })
  else if (delta < -5) insights.push({ type: 'trend', title: 'Score Declining', body: `Your skin score decreased by ${Math.abs(delta)} points recently. Consider reviewing any new products you have introduced.`, severity: 'alert' })
  else insights.push({ type: 'trend', title: 'Score Holding Steady', body: 'Your skin score is relatively stable. Consistency is key — keep logging to identify patterns.', severity: 'neutral' })

  if (avgAcne >= 3.5) insights.push({ type: 'suggestion', title: 'Acne Management Tip', body: 'Your acne levels are elevated on average. Consider incorporating a BHA (like Salicylic Acid) to help unclog pores and reduce breakouts.', severity: 'warning' })
  if (avgIrritation >= 3) insights.push({ type: 'warning', title: 'Persistent Irritation', body: 'You have logged high irritation consistently. Try simplifying your routine and patch test any new actives before reintroducing them.', severity: 'warning' })
  else insights.push({ type: 'suggestion', title: 'Skin Barrier Looking Healthy', body: 'Low irritation scores suggest your skin barrier is in good shape. A ceramide-rich moisturizer can help maintain this.', severity: 'positive' })

  return insights
}

export default function InsightsPage() {
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [activeMetric, setActiveMetric] = useState('score')
  const [loadingAI, setLoadingAI] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const l = getLogs()
    setLogs(l)
    if (l.length >= 3) setInsights(generateLocalInsights(l))
    setMounted(true)
  }, [])

  if (!mounted) return null

  const chartData = [...logs]
    .sort((a, b) => new Date(a.log_date).getTime() - new Date(b.log_date).getTime())
    .map((l) => ({ date: format(new Date(l.log_date), 'MMM d'), score: calculateSkinScore(l), acne: l.acne, oiliness: l.oiliness, dryness: l.dryness, redness: l.redness, irritation: l.irritation }))

  const avg = chartData.length ? Math.round(chartData.reduce((s, d) => s + d.score, 0) / chartData.length) : 0
  const best = chartData.length ? Math.max(...chartData.map((d) => d.score)) : 0
  const trend = chartData.length > 1 ? chartData[chartData.length - 1].score - chartData[0].score : 0

  const refreshInsights = () => {
    setLoadingAI(true)
    setTimeout(() => { setInsights(generateLocalInsights(logs)); setLoadingAI(false) }, 700)
  }

  return (
    <div style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fade-up">
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', marginBottom: 3 }}>Your</p>
        <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-playfair)', color: '#f5f0e8', letterSpacing: '-0.02em' }}>Insights</h1>
      </div>

      {logs.length === 0 ? (
        <div className="fade-up s1" style={{ ...CARD, textAlign: 'center', padding: '48px 18px' }}>
          <p style={{ fontSize: 38, marginBottom: 12 }}>📊</p>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)', marginBottom: 6 }}>No data yet</p>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-dm)', lineHeight: 1.6 }}>Log your skin daily to unlock trends, charts, and insights.</p>
        </div>
      ) : (
        <>
          <div className="fade-up s1" style={CARD}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {METRICS.map((m) => (
                <button key={m} onClick={() => setActiveMetric(m)} style={{ padding: '4px 11px', borderRadius: 20, border: `1px solid ${activeMetric === m ? M_COLORS[m] : 'rgba(255,255,255,0.08)'}`, background: activeMetric === m ? M_COLORS[m] + '22' : 'transparent', color: activeMetric === m ? M_COLORS[m] : 'rgba(255,255,255,0.32)', fontSize: 11, fontFamily: 'var(--font-dm)', fontWeight: activeMetric === m ? 600 : 400, cursor: 'pointer', transition: 'all 0.15s' }}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
            <SkinChart data={chartData} metric={activeMetric} />
          </div>

          <div className="fade-up s2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { label: 'Avg Score', val: avg, color: '#c4a882' },
              { label: 'Best Score', val: best, color: '#8db5a0' },
              { label: 'Total Logs', val: logs.length, color: '#94b4c0' },
              { label: 'Trend', val: `${trend >= 0 ? '+' : ''}${trend} pts`, color: trend >= 0 ? '#8db5a0' : '#d4867a' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '13px 15px' }}>
                <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>{s.label}</p>
                <p style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: 'var(--font-playfair)' }}>{s.val}</p>
              </div>
            ))}
          </div>

          <div className="fade-up s3">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)' }}>✨ Analysis</h3>
              <button onClick={refreshInsights} disabled={loadingAI} style={{ padding: '5px 12px', borderRadius: 9, border: '1px solid rgba(196,168,130,0.3)', background: 'rgba(196,168,130,0.1)', color: '#c4a882', fontSize: 11, fontFamily: 'var(--font-dm)', cursor: 'pointer', opacity: loadingAI ? 0.5 : 1 }}>
                {loadingAI ? 'Analyzing...' : 'Refresh ↻'}
              </button>
            </div>
            {logs.length < 3 && (
              <div style={{ ...CARD, textAlign: 'center', padding: '24px 18px', background: 'rgba(196,168,130,0.06)', border: '1px solid rgba(196,168,130,0.18)' }}>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-dm)' }}>Log at least 3 days to unlock analysis</p>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {insights.map((ins, i) => {
                const s = SEV[ins.severity] || SEV.neutral
                return (
                  <div key={i} style={{ padding: '14px 16px', borderRadius: 16, background: s.bg, border: `1px solid ${s.border}` }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <span style={{ fontSize: 20, flexShrink: 0 }}>{s.icon}</span>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: s.color, fontFamily: 'var(--font-dm)', marginBottom: 4 }}>{ins.title}</p>
                        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.52)', fontFamily: 'var(--font-dm)', lineHeight: 1.6 }}>{ins.body}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
