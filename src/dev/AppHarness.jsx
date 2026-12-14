// Dev-only: the real app pages with seeded query data (no Supabase), for visual review.
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import '@/index.css'
import { AppRoutes } from '@/App'
import { SessionContext } from '@/lib/session'
import { Toaster } from '@/components/ui/Toaster'
import { addDays, maxDate, minDate, todayInTz } from '@/domain/dates'
import { logs, suggestions, tree } from './fixtures'

const q = new URLSearchParams(location.search)
const path = q.get('path') ?? '/'
const fresh = q.get('fresh') // render wizard: no active mandalart
const tz = 'Asia/Jakarta'
const today = todayInTz(tz)
const uid = 'u1'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false, queryFn: () => new Promise(() => {}) } } })
const active = fresh ? null : tree
qc.setQueryData(['profile', uid], { id: uid, email: 'athallarik24ti@mahasiswa.pcr.ac.id', displayName: 'Arik', timezone: tz })
qc.setQueryData(['mandalart', 'active', tz], active)
const archived = { ...tree, id: 'old', status: 'archived', goal: 'Semester 4 tanpa nilai C', periodStart: '2026-06-01', periodEnd: '2026-11-19', archivedOn: '2026-11-19' }
qc.setQueryData(['mandalart', 'old', tz], archived)
qc.setQueryData(['mandalart', tree.id, tz], tree)
qc.setQueryData(['mandalart', 'archived'], [{ id: 'old', goal: archived.goal, periodStart: archived.periodStart, periodEnd: archived.periodEnd, archivedAt: '2026-11-19T10:00:00Z' }])
qc.setQueryData(['suggestions', tree.id], suggestions)
qc.setQueryData(['suggestions', 'old'], [])
const seedLogs = (id, from, to) => qc.setQueryData(['logs', id, from, to], logs.filter((l) => l.date >= from && l.date <= to))
if (active) {
  seedLogs(tree.id, maxDate(tree.periodStart, addDays(today, -59)), today)
  seedLogs(tree.id, addDays(today, -7), today)
  const end = minDate(today, tree.periodEnd)
  seedLogs(tree.id, maxDate(tree.periodStart, addDays(end, -29)), end)
  seedLogs(tree.id, tree.periodStart, end)
}
seedLogs('old', archived.periodStart, archived.periodEnd)

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={qc}>
    <SessionContext.Provider value={{ session: { user: { id: uid } }, loading: false }}>
      <MotionConfig reducedMotion="user">
        <MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>
        <Toaster />
      </MotionConfig>
    </SessionContext.Provider>
  </QueryClientProvider>,
)
