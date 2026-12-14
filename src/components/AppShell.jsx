import { NavLink, Outlet, useLocation } from 'react-router'
import { motion } from 'motion/react'
import { Archive, LayoutGrid, PencilLine, Settings } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Mark } from './Mark'

const NAV = [
  { to: '/', label: 'Mandalart', icon: LayoutGrid, end: true },
  { to: '/catat', label: 'Catat', icon: PencilLine, primary: true },
  { to: '/arsip', label: 'Arsip', icon: Archive },
  { to: '/pengaturan', label: 'Akun', icon: Settings },
]

export function AppShell() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-dvh pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <header className="sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-[84rem] items-center gap-6 px-4 md:px-6">
          <NavLink to="/" className="flex items-center gap-2.5" aria-label="Mandalart, beranda">
            <Mark size={24} />
            <span className="font-display text-lg">Mandalart</span>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Utama">
            {NAV.map(({ to, label, icon: Icon, end, primary }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => cn(
                  'pressable inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-[0.9375rem] font-medium transition-[background-color,color,transform] duration-150',
                  primary
                    ? 'bg-kon text-on-kon hover:bg-kon-hover ml-2'
                    : isActive ? 'bg-sunk text-ink' : 'text-muted hover:bg-sunk hover:text-ink',
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                {primary ? 'Catat hari ini' : label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <motion.div key={pathname.split('/')[1] || 'home'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}>
        <Outlet />
      </motion.div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-surface/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Utama"
      >
        <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
          {NAV.map(({ to, label, icon: Icon, end, primary }) => (
            <li key={to} className="grid place-items-center">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) => cn(
                  'pressable relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[0.6875rem] font-medium transition-[color,transform] duration-150',
                  primary ? 'bg-kon px-4 text-on-kon shadow-[var(--shadow-float)]' : isActive ? 'text-ink' : 'text-muted',
                )}
              >
                {({ isActive }) => (
                  <>
                    {isActive && !primary && (
                      <motion.span layoutId="tab-pill" className="absolute inset-0 -z-10 rounded-xl bg-sunk" transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }} />
                    )}
                    <Icon className="size-5" strokeWidth={isActive ? 2.1 : 1.75} aria-hidden />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
