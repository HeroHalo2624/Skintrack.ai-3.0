'use client'

import { useState, useEffect } from 'react'
import { getLogs, getProducts } from '@/lib/storage'

const CARD: React.CSSProperties = { background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 18, padding: 18 }

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <div onClick={onToggle} style={{ width: 44, height: 24, borderRadius: 12, background: on ? '#c4a882' : 'rgba(255,255,255,0.12)', position: 'relative', cursor: 'pointer', transition: 'background 0.25s ease', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 2, width: 20, height: 20, borderRadius: 10, background: on ? '#1a1a1a' : 'rgba(255,255,255,0.4)', left: on ? 22 : 2, transition: 'left 0.25s ease' }} />
    </div>
  )
}

type Prefs = { spfReminder: boolean; irritationAlerts: boolean; conflictWarnings: boolean }

export default function SettingsPage() {
  const [prefs, setPrefs] = useState<Prefs>({ spfReminder: true, irritationAlerts: true, conflictWarnings: true })
  const [logCount, setLogCount] = useState(0)
  const [productCount, setProductCount] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [cleared, setCleared] = useState(false)

  useEffect(() => {
    setLogCount(getLogs().length)
    setProductCount(getProducts().length)
    const saved = localStorage.getItem('skintrack_prefs')
    if (saved) setPrefs(JSON.parse(saved))
    setMounted(true)
  }, [])

  if (!mounted) return null

  const toggle = (k: keyof Prefs) => {
    const next = { ...prefs, [k]: !prefs[k] }
    setPrefs(next)
    localStorage.setItem('skintrack_prefs', JSON.stringify(next))
  }

  const exportData = () => {
    const data = JSON.stringify({ logs: getLogs(), products: getProducts() }, null, 2)
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `skintrack-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearAll = () => {
    if (!confirm('Are you sure? This will delete ALL your logs and products permanently.')) return
    localStorage.removeItem('skintrack_logs')
    localStorage.removeItem('skintrack_products')
    localStorage.removeItem('skintrack_seeded')
    setCleared(true)
    setLogCount(0)
    setProductCount(0)
  }

  const row = (last?: boolean): React.CSSProperties => ({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: last ? 'none' : '1px solid rgba(255,255,255,0.06)' })

  return (
    <div style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fade-up">
        <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-playfair)', color: '#f5f0e8', letterSpacing: '-0.02em' }}>Settings</h1>
      </div>

      <div className="fade-up s1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[{ label: '📝 Daily Logs', val: logCount }, { label: '🧴 Products', val: productCount }].map((s) => (
          <div key={s.label} style={{ ...CARD, padding: '13px 15px', textAlign: 'center' }}>
            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', fontFamily: 'var(--font-dm)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: 26, fontWeight: 700, color: '#c4a882', fontFamily: 'var(--font-playfair)' }}>{s.val}</p>
          </div>
        ))}
      </div>

      <div className="fade-up s2" style={CARD}>
        <h3 style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 4 }}>Smart Alerts</h3>
        {([
          { key: 'spfReminder', label: 'SPF Reminder', desc: 'Alert when using Retinol without SPF' },
          { key: 'irritationAlerts', label: 'Irritation Alerts', desc: 'Warn after 3+ days of high irritation' },
          { key: 'conflictWarnings', label: 'Ingredient Warnings', desc: 'Detect conflicting ingredient combos' },
        ] as const).map((item, i, arr) => (
          <div key={item.key} style={row(i === arr.length - 1)}>
            <div>
              <p style={{ fontSize: 13, color: '#f5f0e8', fontFamily: 'var(--font-dm)', fontWeight: 500 }}>{item.label}</p>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.32)', fontFamily: 'var(--font-dm)', marginTop: 1 }}>{item.desc}</p>
            </div>
            <Toggle on={prefs[item.key]} onToggle={() => toggle(item.key)} />
          </div>
        ))}
      </div>

      <div className="fade-up s3" style={CARD}>
        <h3 style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 4 }}>Data</h3>
        <div style={row()}>
          <div>
            <p style={{ fontSize: 13, color: '#94b4c0', fontFamily: 'var(--font-dm)', fontWeight: 500 }}>Export Data</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.32)', fontFamily: 'var(--font-dm)', marginTop: 1 }}>Download logs and products as JSON</p>
          </div>
          <button onClick={exportData} style={{ padding: '6px 13px', borderRadius: 9, border: '1px solid rgba(148,180,192,0.3)', background: 'rgba(148,180,192,0.1)', color: '#94b4c0', fontSize: 12, fontFamily: 'var(--font-dm)', cursor: 'pointer', fontWeight: 600 }}>Export</button>
        </div>
        <div style={row(true)}>
          <div>
            <p style={{ fontSize: 13, color: '#d4867a', fontFamily: 'var(--font-dm)', fontWeight: 500 }}>Clear All Data</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.32)', fontFamily: 'var(--font-dm)', marginTop: 1 }}>Permanently delete everything</p>
          </div>
          <button onClick={clearAll} style={{ padding: '6px 13px', borderRadius: 9, border: '1px solid rgba(212,134,122,0.3)', background: 'rgba(212,134,122,0.1)', color: '#d4867a', fontSize: 12, fontFamily: 'var(--font-dm)', cursor: 'pointer', fontWeight: 600 }}>
            {cleared ? 'Done' : 'Clear'}
          </button>
        </div>
      </div>

      <div className="fade-up s4" style={CARD}>
        <h3 style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 4 }}>About</h3>
        {[
          { label: 'Version', val: '1.0.0' },
          { label: 'Storage', val: 'Local (your device)' },
          { label: 'Privacy', val: '100% on-device', color: '#8db5a0' },
        ].map((s, i, arr) => (
          <div key={s.label} style={row(i === arr.length - 1)}>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', fontFamily: 'var(--font-dm)' }}>{s.label}</p>
            <p style={{ fontSize: 13, color: s.color || 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-dm)' }}>{s.val}</p>
          </div>
        ))}
      </div>

      <a href="https://buymeacoffee.com/brianm2624" target="_blank" rel="noopener noreferrer" className="fade-up s5"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '20px 18px', borderRadius: 18, textDecoration: 'none', background: 'linear-gradient(135deg, rgba(255,213,79,0.12), rgba(255,179,0,0.08))', border: '1px solid rgba(255,213,79,0.25)', transition: 'opacity 0.2s', marginBottom: 4 }}>
        <span style={{ fontSize: 28 }}>☕</span>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#FFD54F', fontFamily: 'var(--font-dm)' }}>Buy me a coffee</p>
        <p style={{ fontSize: 12, color: 'rgba(255,213,79,0.6)', fontFamily: 'var(--font-dm)', textAlign: 'center', lineHeight: 1.5 }}>If SkinTrack AI helps your skin journey,<br />a coffee would mean the world! ☀️</p>
      </a>

      <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.18)', fontFamily: 'var(--font-dm)', paddingBottom: 4 }}>SkinTrack AI · Made with ❤️</p>
    </div>
  )
}
