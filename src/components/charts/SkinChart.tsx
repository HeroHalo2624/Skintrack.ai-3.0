'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS: Record<string, string> = {
  score: '#c4a882', acne: '#d4867a', oiliness: '#94b4c0',
  dryness: '#e8c87a', redness: '#d49a8a', irritation: '#b89bbf',
}

export default function SkinChart({ data, metric }: { data: Record<string, any>[]; metric: string }) {
  const color = COLORS[metric] || '#c4a882'
  return (
    <ResponsiveContainer width="100%" height={175}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -22 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.28)', fontSize: 10, fontFamily: 'var(--font-dm)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.28)', fontSize: 10, fontFamily: 'var(--font-dm)' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: '#1c1712', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontFamily: 'var(--font-dm)', fontSize: 12 }} labelStyle={{ color: '#f5f0e8' }} itemStyle={{ color }} />
        <Line type="monotone" dataKey={metric} stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color, strokeWidth: 0 }} activeDot={{ r: 5, fill: color }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
