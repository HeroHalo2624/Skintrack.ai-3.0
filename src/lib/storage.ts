import type { DailyLog, Product } from '@/types'

// ── Storage keys ───────────────────────────────────────────────
const KEYS = {
  logs: 'skintrack_logs',
  products: 'skintrack_products',
}

function load<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(key) || '[]')
  } catch {
    return []
  }
}

function save<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(data))
}

function uuid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

// ── Daily Logs ─────────────────────────────────────────────────
export function getLogs(): DailyLog[] {
  return load<DailyLog>(KEYS.logs).sort(
    (a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime()
  )
}

export function upsertLog(log: Omit<DailyLog, 'id' | 'created_at'>): DailyLog {
  const logs = load<DailyLog>(KEYS.logs)
  const existing = logs.findIndex(l => l.log_date === log.log_date)
  const entry: DailyLog = {
    ...log,
    id: existing >= 0 ? logs[existing].id : uuid(),
    created_at: existing >= 0 ? logs[existing].created_at : new Date().toISOString(),
  }
  if (existing >= 0) {
    logs[existing] = entry
  } else {
    logs.push(entry)
  }
  save(KEYS.logs, logs)
  return entry
}

export function deleteLog(id: string): void {
  save(KEYS.logs, load<DailyLog>(KEYS.logs).filter(l => l.id !== id))
}

// ── Products ───────────────────────────────────────────────────
export function getProducts(): Product[] {
  return load<Product>(KEYS.products).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )
}

export function addProduct(product: Omit<Product, 'id' | 'created_at'>): Product {
  const products = load<Product>(KEYS.products)
  const entry: Product = { ...product, id: uuid(), created_at: new Date().toISOString() }
  save(KEYS.products, [...products, entry])
  return entry
}

export function updateProduct(id: string, updates: Partial<Product>): void {
  save(KEYS.products, load<Product>(KEYS.products).map(p => p.id === id ? { ...p, ...updates } : p))
}

export function deleteProduct(id: string): void {
  save(KEYS.products, load<Product>(KEYS.products).filter(p => p.id !== id))
}

// ── Seed default products for first-time users ─────────────────
export function seedDefaultProducts(): void {
  if (typeof window === 'undefined') return
  if (localStorage.getItem('skintrack_seeded')) return
  const defaults: Omit<Product, 'id' | 'created_at'>[] = [
    { name: 'Gentle Foaming Cleanser', brand: 'CeraVe', category: 'Cleanser', ingredients: ['Ceramides', 'Niacinamide'], frequency: 'Daily', status: 'active', start_date: new Date().toISOString().split('T')[0], notes: null },
    { name: 'Niacinamide 10% + Zinc', brand: 'The Ordinary', category: 'Serum', ingredients: ['Niacinamide', 'Zinc'], frequency: 'Daily', status: 'active', start_date: new Date().toISOString().split('T')[0], notes: null },
    { name: 'Moisturizing Cream', brand: 'Neutrogena', category: 'Moisturizer', ingredients: ['Hyaluronic Acid', 'Ceramides'], frequency: 'Daily', status: 'active', start_date: new Date().toISOString().split('T')[0], notes: null },
    { name: 'Mineral SPF 50', brand: 'EltaMD', category: 'SPF', ingredients: ['Zinc Oxide'], frequency: 'AM only', status: 'active', start_date: new Date().toISOString().split('T')[0], notes: null },
  ]
  defaults.forEach(addProduct)
  localStorage.setItem('skintrack_seeded', '1')
}
