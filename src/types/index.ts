export interface DailyLog {
  id: string
  log_date: string
  acne: number
  oiliness: number
  dryness: number
  redness: number
  irritation: number
  notes: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  brand: string | null
  category: string
  ingredients: string[]
  frequency: string
  status: 'active' | 'paused'
  start_date: string
  notes: string | null
  created_at: string
}

export interface AIInsight {
  type: 'trend' | 'warning' | 'alert' | 'suggestion'
  title: string
  body: string
  severity: 'positive' | 'warning' | 'alert' | 'neutral'
}
