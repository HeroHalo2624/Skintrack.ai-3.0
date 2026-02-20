'use client'

export default function MetricSlider({ label, value, onChange, color = '#c4a882' }: { label: string; value: number; onChange: (v: number) => void; color?: string }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-dm)' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color, fontFamily: 'var(--font-dm)' }}>{value}<span style={{ opacity: 0.4 }}>/5</span></span>
      </div>
      <div style={{ position: 'relative', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.09)', cursor: 'pointer' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${(value/5)*100}%`, borderRadius: 3, background: color, transition: 'width 0.15s ease' }} />
        <input type="range" min={1} max={5} value={value} onChange={e => onChange(+e.target.value)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
        {[1,2,3,4,5].map(n => (
          <span key={n} onClick={() => onChange(n)} style={{ fontSize: 10, color: n <= value ? color : 'rgba(255,255,255,0.18)', cursor: 'pointer', transition: 'color 0.15s' }}>●</span>
        ))}
      </div>
    </div>
  )
}
