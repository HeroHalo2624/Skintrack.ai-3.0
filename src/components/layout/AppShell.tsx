'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/dashboard', icon: '🏠', label: 'Home' },
  { href: '/log',       icon: '📝', label: 'Log'  },
  { href: '/routine',   icon: '🧴', label: 'Routine' },
  { href: '/insights',  icon: '📊', label: 'Insights' },
  { href: '/settings',  icon: '⚙️', label: 'More' },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div style={{ maxWidth: 430, margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, #1b1612 0%, #110e0b 100%)', position: 'relative' }}>
      <div style={{ position: 'fixed', top: -60, left: '50%', transform: 'translateX(-50%)', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,168,130,0.07) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <main style={{ flex: 1, overflowY: 'auto', position: 'relative', zIndex: 1, paddingBottom: 88 }}>
        {children}
      </main>
      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, zIndex: 50, background: 'rgba(15,12,9,0.94)', backdropFilter: 'blur(24px)', borderTop: '1px solid rgba(255,255,255,0.07)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', padding: '8px 4px 6px' }}>
          {NAV.map((item) => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '6px 10px', borderRadius: 12, textDecoration: 'none', flex: 1, background: active ? 'rgba(196,168,130,0.18)' : 'transparent', transition: 'background 0.2s ease' }}>
                <span style={{ fontSize: 19, lineHeight: 1 }}>{item.icon}</span>
                <span style={{ fontSize: 9.5, fontWeight: active ? 700 : 400, letterSpacing: '0.07em', textTransform: 'uppercase', color: active ? '#c4a882' : 'rgba(255,255,255,0.3)', transition: 'color 0.2s', fontFamily: 'var(--font-dm)' }}>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
