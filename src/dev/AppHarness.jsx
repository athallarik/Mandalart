// Dev-only: the real app pages with seeded query data (no Supabase), for visual review.
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import '@/shared/styles/global.css'
import { AppRoutes } from '@/app/App'
import { SessionContext } from '@/shared/lib/session'
import { Toaster } from '@/shared/ui/Toaster'
import { MascotProvider } from '@/features/mascot/MascotProvider'
import { useMascot } from '@/features/mascot/mascotContext'
import { useEffect } from 'react'
import { addDays, maxDate, minDate, todayInTz } from '@/domain/dates'
import { logs, suggestions, tree } from './fixtures'

const q = new URLSearchParams(location.search)
const path = q.get('path') ?? '/'
const fresh = q.get('fresh') // render wizard: no active mandalart
const tz = 'Asia/Jakarta'
const today = todayInTz(tz)
const uid = 'u1'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false, queryFn: () => new Promise(() => {}) } } })
const shortTree = { ...tree, periodStart: addDays(today, -14), periodEnd: addDays(today, 16) }
const active = fresh ? null : q.get('short') ? shortTree : tree
qc.setQueryData(['profile', uid], { id: uid, email: 'athallarik24ti@mahasiswa.pcr.ac.id', displayName: 'Arik', timezone: tz })
qc.setQueryData(['mandalart', 'active', tz], active)
const T = active ?? tree
const archived = { ...tree, id: 'old', status: 'archived', goal: 'Semester 4 tanpa nilai C', periodStart: '2026-06-01', periodEnd: '2026-11-19', archivedOn: '2026-11-19' }
qc.setQueryData(['mandalart', 'old', tz], archived)
qc.setQueryData(['mandalart', tree.id, tz], tree)
qc.setQueryData(['mandalart', 'archived'], [{ id: 'old', goal: archived.goal, periodStart: archived.periodStart, periodEnd: archived.periodEnd, archivedAt: '2026-11-19T10:00:00Z' }])
qc.setQueryData(['suggestions', tree.id], suggestions)
qc.setQueryData(['suggestions', 'old'], [])
const seedLogs = (id, from, to) => qc.setQueryData(['logs', id, from, to], logs.filter((l) => l.date >= from && l.date <= to))
if (active) {
  seedLogs(T.id, maxDate(T.periodStart, addDays(today, -59)), today)
  seedLogs(T.id, addDays(today, -7), today)
  const end = minDate(today, T.periodEnd)
  seedLogs(T.id, maxDate(T.periodStart, addDays(end, -29)), end)
  seedLogs(T.id, T.periodStart, end)
}
seedLogs('old', archived.periodStart, archived.periodEnd)

// ?tunas=sheet shows a mascot moment for visual review
function DemoMoment() {
  const { celebrate } = useMascot()
  const kind = q.get('tunas')
  useEffect(() => {
    if (!kind) return
    localStorage.removeItem('mandalart.tunas')
    const t = setTimeout(() => celebrate(kind, { aspect: 'Kesehatan', n: 7, target: '50 menit', leaves: 3 }), 300)
    return () => clearTimeout(t)
  }, [kind, celebrate])
  return null
}

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={qc}>
    <SessionContext.Provider value={{ session: q.get('anon') ? null : { user: { id: uid } }, loading: false }}>
      <MotionConfig reducedMotion="user">
        <MascotProvider>
          <MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>
          <Toaster />
          <DemoMoment />
        </MascotProvider>
      </MotionConfig>
    </SessionContext.Provider>
  </QueryClientProvider>,
)
