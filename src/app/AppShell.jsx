import { NavLink, Outlet, useLocation } from 'react-router'
import { motion } from 'motion/react'
import { Archive, LayoutGrid, PencilLine } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { formatWeekday } from '@/shared/lib/format'
import { Mark } from '@/shared/ui/Mark'
import { useActiveMandalart, useToday } from '@/data/hooks'
import { dayNumber } from '@/features/log/periodModel'
import { AccountMenu } from './AccountMenu'

const NAV = [
  { to: '/catat', label: 'Catat', icon: PencilLine },
  { to: '/grid', label: 'Grid', icon: LayoutGrid },
  { to: '/arsip', label: 'Arsip', icon: Archive },
]

export function AppShell() {
  const { pathname } = useLocation()
  const today = useToday()
  const { data: tree } = useActiveMandalart()
  const inPeriod = tree && today >= tree.periodStart && today <= tree.periodEnd
  // the action detail page belongs to the grid
  const isOn = (to, isActive) => (to === '/grid' ? isActive || pathname.startsWith('/aksi/') : isActive)

  return (
    <div className="min-h-dvh pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <header className="sticky top-0 z-30 border-b border-rule bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[85rem] items-center gap-7 px-4 md:px-8">
          <NavLink to="/catat" className="flex h-11 items-center gap-2.5" aria-label="Mandalart, ke Catat">
            <Mark size={24} />
            <span className="text-[1.1875rem] font-bold tracking-[-0.02em]">Mandalart</span>
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Utama">
            {NAV.map(({ to, label }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) => cn(
                  'pressable inline-flex h-10 items-center rounded-[var(--radius-control)] px-3.5 text-sm font-semibold transition-[background-color,color,transform] duration-150',
                  isOn(to, isActive) ? 'bg-sunk text-ink' : 'text-muted hover:text-ink',
                )}>
                {label}
              </NavLink>
            ))}
          </nav>
          <p className="label ml-auto text-muted">
            <span className="hidden lg:inline">{formatWeekday(today)}</span>
            {inPeriod && <><span className="hidden lg:inline"> · </span>Hari ke {dayNumber(tree.periodStart, today)}</>}
          </p>
          <AccountMenu />
        </div>
      </header>

      <motion.div key={pathname.split('/')[1] || 'home'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}>
        <Outlet />
      </motion.div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-surface pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Utama">
        <ul className="mx-auto grid h-[4.5rem] max-w-md grid-cols-3 gap-1 px-2">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex">
              <NavLink to={to}
                className={({ isActive }) => cn(
                  'pressable relative my-1.5 flex w-full flex-col items-center justify-center gap-0.5 rounded-[10px] text-[0.6875rem] font-semibold transition-[color,background-color,transform] duration-150',
                  isOn(to, isActive) ? 'bg-sunk text-ink' : 'text-muted',
                )}>
                {({ isActive }) => {
                  const on = isOn(to, isActive)
                  return (
                    <>
                      <Icon className={cn('size-5', on && to === '/catat' && 'text-kon')} strokeWidth={on ? 2.2 : 1.75} aria-hidden />
                      {label}
                    </>
                  )
                }}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
