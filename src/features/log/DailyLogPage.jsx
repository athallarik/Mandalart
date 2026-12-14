import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { isPeriodOver } from '@/domain/summary'
import { addDays } from '@/domain/dates'
import { isAchieved } from '@/domain/achievement'
import { formatWeekday } from '@/lib/format'
import { Page } from '@/components/Page'
import { Skeleton } from '@/components/ui/Skeleton'
import { useActiveMandalart, useLogs, useSuggestions, useSuggestionSync, useToday, useUpsertLog } from '@/data/hooks'
import { LogRow } from './LogRow'
import { Hanko } from '@/features/grid/Hanko'
import { LogDatePicker } from './LogDatePicker'
import { dailyTally, editableDates, isEditable, rowsForDate } from './logModel'

export default function DailyLogPage() {
  const today = useToday()
  const { data: tree, isLoading } = useActiveMandalart()
  const [picked, setPicked] = useState(null)
  const date = picked && isEditable(picked, today) ? picked : today
  // 8 days: the 7 editable ones plus the day before, which overload suggestions need
  const logs = useLogs(tree, addDays(today, -7), today)
  const suggestions = useSuggestions(tree)
  useSuggestionSync(tree, logs.data ? logs.byAction : null, suggestions.data, today)
  const save = useUpsertLog(tree?.id)

  const groups = useMemo(() => (tree ? rowsForDate(tree, date) : []), [tree, date])

  if (isLoading) return <Page title="Catat"><Skeleton className="h-96" /></Page>
  if (!tree) return <Navigate to="/buat" replace />

  if (isPeriodOver(tree, today)) {
    return (
      <Page title="Catat" width="max-w-2xl">
        <div className="rounded-[var(--radius-panel)] border border-rule bg-surface p-5">
          <p className="font-bold">Periode sudah selesai</p>
          <p className="mt-1 text-muted">Mandalart ini berakhir dan tidak bisa dicatat lagi. Lihat ringkasannya lalu mulai periode baru.</p>
          <Link to="/" className="mt-3 inline-block font-medium text-kon underline underline-offset-4">Lihat ringkasan</Link>
        </div>
      </Page>
    )
  }

  const tally = dailyTally(tree, logs.byAction, date)
  const readOnly = !isEditable(date, today)

  return (
    <Page title="Catat" subtitle={formatWeekday(date)} width="max-w-2xl">
      <LogDatePicker dates={editableDates(today)} value={date} today={today} onChange={setPicked} />
      {groups.length === 0 ? (
        <p className="mt-10 text-center text-muted">Belum ada aksi untuk dicatat. Tambahkan aksi dari grid Mandalart.</p>
      ) : (
        <div className="mt-6 flex flex-col gap-8 pb-20">
          {groups.map((g) => {
            const done = g.actions.filter((a) => isAchieved(a, logs.byAction.get(a.id)?.get(date), date)).length
            return (
              <section key={g.id} aria-labelledby={`g-${g.id}`}>
                <h2 id={`g-${g.id}`} data-hue={g.slot} className="mb-2.5 flex items-center gap-2.5 text-[1.0625rem] font-bold">
                  <span className="dye-solid grid size-7 place-items-center rounded-[8px] text-xs tabular" aria-hidden>{g.slot + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{g.title}</span>
                  <span className="tabular text-sm font-normal text-muted">{done}/{g.actions.length}</span>
                </h2>
                <ul className="flex flex-col gap-2">
                  {g.actions.map((a) => (
                    <LogRow key={a.id} hue={g.slot} action={a} log={logs.byAction.get(a.id)?.get(date)} date={date} today={today} onLog={save} readOnly={readOnly} />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
      <TallyBar tally={tally} />
    </Page>
  )
}

function TallyBar({ tally }) {
  const pct = tally.total ? tally.achieved / tally.total : 0
  const all = tally.total > 0 && tally.achieved === tally.total
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 md:bottom-4">
      <div className="mx-auto max-w-2xl px-4">
        <div className="flex items-center gap-3 rounded-[var(--radius-panel)] border border-rule bg-surface/95 px-4 py-3 shadow-[var(--shadow-float)] backdrop-blur-sm" role="status" aria-live="polite">
          {all && <Hanko size={24} />}
          <span className="tabular text-[0.9375rem]">{all ? <span className="font-bold">Semua tercapai hari ini</span> : <><span className="font-bold">{tally.achieved}</span> dari {tally.total} aksi tercapai</>}</span>
          <span className="ml-auto h-1.5 w-28 overflow-hidden rounded-full bg-sunk" aria-hidden>
            <span className={`block h-full origin-left rounded-full transition-transform duration-300 ease-[var(--ease-out)] ${all ? 'bg-shu' : 'bg-kon'}`} style={{ transform: `scaleX(${pct})` }} />
          </span>
        </div>
      </div>
    </div>
  )
}
