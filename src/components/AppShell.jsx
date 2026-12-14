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
      <header className="sticky top-0 z-30 border-b border-ink bg-paper pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-[84rem] items-center gap-6 px-4 md:px-6">
          <NavLink to="/" className="flex h-11 items-center gap-2.5" aria-label="Mandalart, beranda">
            <Mark size={22} />
            <span className="display text-[1.125rem] tracking-[-0.02em]">Mandalart</span>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Utama">
            {NAV.map(({ to, label, icon: Icon, end, primary }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => cn(
                  'pressable label inline-flex h-9 items-center gap-2 px-3 transition-[background-color,color,transform] duration-150',
                  primary
                    ? 'ml-2 bg-shu text-on-shu hover:bg-shu-hover'
                    : isActive ? 'text-ink underline decoration-2 underline-offset-[10px]' : 'text-muted hover:text-ink',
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
        className="fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Utama"
      >
        <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
          {NAV.map(({ to, label, icon: Icon, end, primary }) => (
            <li key={to} className="flex">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) => cn(
                  'pressable relative flex h-full w-full flex-col items-center justify-center gap-1 text-[0.625rem] font-semibold uppercase tracking-[0.08em] transition-[color,transform] duration-150',
                  primary ? 'bg-shu text-on-shu' : isActive ? 'text-ink' : 'text-muted',
                )}
              >
                {({ isActive }) => (
                  <>
                    {isActive && !primary && (
                      <motion.span layoutId="tab-pill" className="absolute inset-x-3 top-0 h-[3px] bg-ink" transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }} />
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
