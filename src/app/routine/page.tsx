'use client'

import { useState, useEffect } from 'react'
import { getProducts, addProduct, updateProduct, deleteProduct } from '@/lib/storage'
import type { Product } from '@/types'

const CATS = ['Cleanser', 'Toner', 'Serum', 'Treatment', 'Moisturizer', 'SPF', 'Eye Cream', 'Exfoliant', 'Mask']
const FREQS = ['Daily', 'AM only', 'PM only', '2x/day', '3x/week', '2x/week', 'Weekly', 'As needed']
const INGS = ['Retinol', 'Niacinamide', 'Vitamin C', 'Hyaluronic Acid', 'AHA', 'BHA', 'Ceramides', 'Peptides', 'Zinc', 'Benzoyl Peroxide', 'Salicylic Acid', 'Glycolic Acid', 'Azelaic Acid', 'Snail Mucin']

const CAT_COLORS: Record<string, string> = {
  Cleanser: '#94b4c0', Toner: '#8db5a0', Serum: '#c4a882', Treatment: '#b89bbf',
  Moisturizer: '#8db5a0', SPF: '#e8c87a', 'Eye Cream': '#d4867a', Exfoliant: '#d49a8a', Mask: '#c4a882',
}

const CARD: React.CSSProperties = { background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 18, padding: 18 }
const INPUT: React.CSSProperties = { width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#f5f0e8', fontSize: 13, fontFamily: 'var(--font-dm)', outline: 'none', boxSizing: 'border-box' }

type Form = { name: string; brand: string; category: string; frequency: string; ingredients: string[] }

export default function RoutinePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState<Form>({ name: '', brand: '', category: 'Serum', frequency: 'Daily', ingredients: [] })
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setProducts(getProducts()); setMounted(true) }, [])
  if (!mounted) return null

  const reload = () => setProducts(getProducts())

  const handleAdd = () => {
    if (!form.name.trim()) return
    addProduct({ ...form, brand: form.brand || null, status: 'active', start_date: new Date().toISOString().split('T')[0], notes: null })
    setForm({ name: '', brand: '', category: 'Serum', frequency: 'Daily', ingredients: [] })
    setShowAdd(false)
    reload()
  }

  const toggleStatus = (p: Product) => { updateProduct(p.id, { status: p.status === 'active' ? 'paused' : 'active' }); reload() }
  const remove = (id: string) => { deleteProduct(id); reload() }
  const toggleIng = (ing: string) => setForm((prev) => ({ ...prev, ingredients: prev.ingredients.includes(ing) ? prev.ingredients.filter((i) => i !== ing) : [...prev.ingredients, ing] }))

  const active = products.filter((p) => p.status === 'active')
  const paused = products.filter((p) => p.status === 'paused')

  return (
    <div style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fade-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)', marginBottom: 3 }}>Manage Your</p>
          <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-playfair)', color: '#f5f0e8', letterSpacing: '-0.02em' }}>Routine</h1>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} style={{ padding: '8px 16px', borderRadius: 11, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-dm)', transition: 'all 0.2s', background: showAdd ? 'rgba(255,255,255,0.09)' : 'linear-gradient(135deg, #c4a882, #a88860)', color: showAdd ? 'rgba(255,255,255,0.45)' : '#1a1a1a', boxShadow: showAdd ? 'none' : '0 4px 14px rgba(196,168,130,0.22)' }}>
          {showAdd ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showAdd && (
        <div className="fade-up" style={{ ...CARD, border: '1px solid rgba(196,168,130,0.25)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: '#c4a882', fontFamily: 'var(--font-dm)', marginBottom: 14 }}>New Product</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[{ k: 'name', ph: 'Product name *' }, { k: 'brand', ph: 'Brand (optional)' }].map((f) => (
                <div key={f.k}>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>{f.k}</p>
                  <input value={form[f.k as keyof Form] as string} onChange={(e) => setForm((p) => ({ ...p, [f.k]: e.target.value }))} placeholder={f.ph} style={INPUT} />
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[{ k: 'category', opts: CATS }, { k: 'frequency', opts: FREQS }].map((s) => (
                <div key={s.k}>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>{s.k}</p>
                  <select value={form[s.k as keyof Form] as string} onChange={(e) => setForm((p) => ({ ...p, [s.k]: e.target.value }))} style={{ ...INPUT, background: '#1c1712' }}>
                    {s.opts.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div>
              <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Active Ingredients</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {INGS.map((ing) => {
                  const sel = form.ingredients.includes(ing)
                  return (
                    <button key={ing} onClick={() => toggleIng(ing)} style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, fontFamily: 'var(--font-dm)', cursor: 'pointer', border: `1px solid ${sel ? 'rgba(196,168,130,0.5)' : 'rgba(255,255,255,0.09)'}`, background: sel ? 'rgba(196,168,130,0.2)' : 'rgba(255,255,255,0.05)', color: sel ? '#c4a882' : 'rgba(255,255,255,0.38)', transition: 'all 0.15s' }}>
                      {ing}
                    </button>
                  )
                })}
              </div>
            </div>
            <button onClick={handleAdd} disabled={!form.name.trim()} style={{ padding: '12px 0', borderRadius: 12, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #c4a882, #a88860)', color: '#1a1a1a', fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-dm)', marginTop: 4, opacity: form.name.trim() ? 1 : 0.5 }}>
              Add to Routine
            </button>
          </div>
        </div>
      )}

      {products.length === 0 ? (
        <div className="fade-up s1" style={{ ...CARD, textAlign: 'center', padding: '40px 18px' }}>
          <p style={{ fontSize: 36, marginBottom: 10 }}>🧴</p>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)', marginBottom: 4 }}>No products yet</p>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-dm)' }}>Tap &quot;+ Add&quot; to build your routine</p>
        </div>
      ) : (
        [{ label: '✅ Active', list: active }, { label: '⏸ Paused', list: paused }].map((group) => {
          if (!group.list.length) return null
          return (
            <div key={group.label} className="fade-up s2">
              <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', fontFamily: 'var(--font-dm)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 8 }}>{group.label} ({group.list.length})</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {group.list.map((product) => (
                  <div key={product.id} style={{ ...CARD, padding: '14px 15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 5, fontWeight: 600, fontFamily: 'var(--font-dm)', background: (CAT_COLORS[product.category] || '#c4a882') + '22', color: CAT_COLORS[product.category] || '#c4a882' }}>{product.category}</span>
                          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.28)', fontFamily: 'var(--font-dm)' }}>{product.frequency}</span>
                        </div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: '#f5f0e8', fontFamily: 'var(--font-dm)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</p>
                        {product.brand && <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-dm)' }}>{product.brand}</p>}
                        {product.ingredients.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                            {product.ingredients.map((ing) => <span key={ing} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 5, background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.42)', fontFamily: 'var(--font-dm)' }}>{ing}</span>)}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                        <button onClick={() => toggleStatus(product)} style={{ padding: '5px 10px', borderRadius: 8, border: `1px solid ${product.status === 'active' ? 'rgba(141,181,160,0.35)' : 'rgba(255,255,255,0.09)'}`, background: product.status === 'active' ? 'rgba(141,181,160,0.14)' : 'transparent', color: product.status === 'active' ? '#8db5a0' : 'rgba(255,255,255,0.28)', fontSize: 11, fontFamily: 'var(--font-dm)', cursor: 'pointer' }}>
                          {product.status === 'active' ? 'Active' : 'Paused'}
                        </button>
                        <button onClick={() => remove(product.id)} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid rgba(212,134,122,0.25)', background: 'rgba(212,134,122,0.08)', color: '#d4867a', fontSize: 11, fontFamily: 'var(--font-dm)', cursor: 'pointer' }}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
