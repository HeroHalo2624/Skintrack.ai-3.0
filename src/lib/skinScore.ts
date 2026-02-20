import type { DailyLog, Product } from '@/types'

const CONFLICTS: [string, string][] = [
  ['Retinol', 'AHA'],
  ['Retinol', 'BHA'],
  ['Retinol', 'Vitamin C'],
  ['AHA', 'BHA'],
  ['Benzoyl Peroxide', 'Retinol'],
]

export function calculateSkinScore(log: Pick<DailyLog, 'acne' | 'oiliness' | 'dryness' | 'redness' | 'irritation'>): number {
  const { acne, redness, irritation, oiliness, dryness } = log
  const raw = 100 - (acne * 8 + redness * 5 + irritation * 7 + oiliness * 3 + dryness * 3)
  return Math.max(0, Math.min(100, Math.round(raw)))
}

export function getStreakCount(logs: DailyLog[]): number {
  if (!logs.length) return 0
  const sorted = [...logs].sort((a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime())
  let streak = 1
  for (let i = 1; i < sorted.length; i++) {
    const diff = Math.round((new Date(sorted[i - 1].log_date).getTime() - new Date(sorted[i].log_date).getTime()) / 86400000)
    if (diff === 1) streak++
    else break
  }
  return streak
}

export function checkAlerts(logs: DailyLog[], products: Product[]): Array<{ msg: string; type: 'warning' | 'alert' | 'info' }> {
  const alerts: Array<{ msg: string; type: 'warning' | 'alert' | 'info' }> = []
  const recent = [...logs].sort((a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime()).slice(0, 3)

  if (recent.length === 3 && recent.every(l => l.irritation >= 3)) {
    alerts.push({ msg: 'High irritation for 3+ days in a row. Consider pausing strong actives and simplifying your routine.', type: 'alert' })
  }

  const active = products.filter(p => p.status === 'active')
  const hasRetinol = active.some(p => p.ingredients.includes('Retinol'))
  const hasSPF = active.some(p => p.category === 'SPF')
  if (hasRetinol && !hasSPF) {
    alerts.push({ msg: 'You\'re using Retinol without SPF. Add a sunscreen to your AM routine to protect your skin.', type: 'warning' })
  }

  const allIngredients: Record<string, string[]> = {}
  for (const p of active) {
    for (const ing of p.ingredients) {
      if (!allIngredients[ing]) allIngredients[ing] = []
      allIngredients[ing].push(p.name)
    }
  }
  for (const [a, b] of CONFLICTS) {
    if (allIngredients[a] && allIngredients[b]) {
      alerts.push({ msg: `Potential conflict: ${a} + ${b} in the same routine. Consider alternating nights.`, type: 'warning' })
    }
  }

  return alerts
}
