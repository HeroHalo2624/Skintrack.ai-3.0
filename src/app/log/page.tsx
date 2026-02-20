'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ScoreRing from '@/components/ui/ScoreRing'
import MetricSlider from '@/components/ui/MetricSlider'
import { upsertLog, getLogs } from '@/lib/storage'
import { calculateSkinScore } from '@/lib/skinScore'
import { format } from 'date-fns'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'

const COLORS: Record<string, string> = {
  acne: '#d4867a', oiliness: '#94b4c0', dryness: '#e8c87a', redness: '#d49a8a', irritation: '#b89bbf',
}

const CARD: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.09)',
  borderRadius: 18,
  padding: 18
}

type Metrics = { acne: number; oiliness: number; dryness: number; redness: number; irritation: number }

export default function LogPage() {
  const router = useRouter()
  const [metrics, setMetrics] = useState<Metrics>({ acne: 2, oiliness: 2, dryness: 2, redness: 1, irritation: 1 })
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [mounted, setMounted] = useState(false)
  const today = format(new Date(), 'yyyy-MM-dd')

  useEffect(() => {
    const logs = getLogs()
    const existing = logs.find((l) => l.log_date === today)
    if (existing) {
      setMetrics({ acne: existing.acne, oiliness: existing.oiliness, dryness: existing.dryness, redness: existing.redness, irritation: existing.irritation })
      setNotes(existing.notes || '')
    }
    setMounted(true)
  }, [today])

  if (!mounted) return null

  const score = calculateSkinScore(metrics)
  const set = (k: keyof Metrics) => (v: number) => setMetrics((p) => ({ ...p, [k]: v }))

  const radarData = Object.entries(metrics).map(([k, v]) => ({
    subject: k.charAt(0).toUpperCase() + k.slice(1),
    value: v,
    fullMark: 5,
  }))

  const handleSave = () => {
    setSaving(true)
    upsertLog({ log_date: today, ...metrics, notes: notes || null })
    setTimeout(() => {
      setSaved(true)
      setTimeout(() => router.push('/dashboard'), 1200)
    }, 400)
  }

  return (
    <div style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fade-up">
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', marginBottom: 3 }}>
          {format(new Date(), 'EEEE, MMMM d')}
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-playfair)', color: '#f5f0e8', letterSpacing: '-0.02em' }}>
          Daily Log
        </h1>
      </div>

      <div className="fade-up s1" style={{ ...CARD, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.09em', fontFamily: 'var(--font-dm)', marginBottom: 6 }}>Projected Score</p>
          <p style={{ fontSize: 38, fontWeight: 700, fontFamily: 'var(--font-playfair)', color: score >= 75 ? '#8db5a0' : score >= 55 ? '#e8c87a' : '#d4867a', lineHeight: 1 }}>{score}</p>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-dm)', marginTop: 5 }}>
            {score >= 75 ? '✨ Looking great!' : score >= 55 ? '🌿 Progressing well' : '💛 Needs attention'}
          </p>
        </div>
        <ScoreRing score={score} size={90} stroke={8} />
      </div>

      <div className="fade-up s2" style={CARD}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)', marginBottom: 16 }}>Skin Metrics</h3>
        {(Object.keys(metrics) as Array<keyof Metrics>).map((k) => (
          <MetricSlider key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} value={metrics[k]} onChange={set(k)} color={COLORS[k]} />
        ))}
      </div>

      <div className="fade-up s3" style={CARD}>
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.38)', textTransform: 'uppercase', letterSpacing: '0.09em', fontFamily: 'var(--font-dm)', marginBottom: 4 }}>Condition Overview</p>
        <ResponsiveContainer width="100%" height={170}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.07)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.38)', fontSize: 11, fontFamily: 'var(--font-dm)' }} />
            <Radar dataKey="value" stroke="#c4a882" fill="#c4a882" fillOpacity={0.22} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="fade-up s4" style={CARD}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)', marginBottom: 10 }}>Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any observations, reactions, or notes about your skin today..."
          rows={3}
          style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 10, padding: '10px 12px', color: '#f5f0e8', fontSize: 13, fontFamily: 'var(--font-dm)', lineHeight: 1.6, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="fade-up s5"
        style={{ padding: '15px 0', borderRadius: 16, border: 'none', cursor: saving ? 'wait' : 'pointer', fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-dm)', transition: 'all 0.3s', background: saved ? 'linear-gradient(135deg, #8db5a0, #6a9a87)' : 'linear-gradient(135deg, #c4a882, #a88860)', color: '#1a1a1a', boxShadow: '0 4px 22px rgba(196,168,130,0.28)', marginBottom: 4 }}
      >
        {saved ? '✓ Saved!' : saving ? 'Saving...' : "Save Today's Log"}
      </button>
    </div>
  )
}
