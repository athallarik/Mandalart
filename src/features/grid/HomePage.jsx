import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { addDays, maxDate } from '@/domain/dates'
import { activeDates, streak as streakOf } from '@/domain/streak'
import { allActions } from '@/data/mappers'
import { useActiveMandalart, useLogs, useSuggestions, useSuggestionSync, useToday } from '@/data/hooks'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { Page } from '@/components/Page'
import { Skeleton } from '@/components/ui/Skeleton'
import { buildGridModel } from './gridModel'
import { LOG_WINDOW_DAYS } from './layout'
import { MandalartGrid } from './MandalartGrid'
import { MobileGrid } from './MobileGrid'
import { GridHeader } from './GridHeader'
import { SuggestionBanner } from './SuggestionBanner'
import { AddActionDialog, AspectSummaryDialog, AspectTitleDialog } from './GridDialogs'

export default function HomePage() {
  const today = useToday()
  const navigate = useNavigate()
  const desktop = useMediaQuery('(min-width: 768px)')
  const { data: tree, isLoading, isError, refetch } = useActiveMandalart()
  const from = tree ? maxDate(tree.periodStart, addDays(today, -(LOG_WINDOW_DAYS - 1))) : null
  const logs = useLogs(tree, from, today)
  const suggestions = useSuggestions(tree)
  useSuggestionSync(tree, logs.data ? logs.byAction : null, suggestions.data, today)

  const [zoomed, setZoomed] = useState(null)
  const [dialog, setDialog] = useState(null)

  const pendingRows = useMemo(() => (suggestions.data ?? []).filter((s) => s.resolved == null), [suggestions.data])
  const model = useMemo(() => tree && buildGridModel(tree, logs.byAction, {
    today, from: addDays(today, -6), to: today,
    pending: new Map(pendingRows.map((s) => [s.action_id, s.kind])),
  }), [tree, logs.byAction, today, pendingRows])
  const streak = useMemo(() => (tree ? streakOf(activeDates(logs.data ?? [], allActions(tree)), today) : 0), [tree, logs.data, today])

  if (isLoading) return <Page><Skeleton className="mb-6 h-16 w-2/3" /><Skeleton className="aspect-square w-full max-w-3xl" /></Page>
  if (isError) return <Page title="Gagal memuat"><p className="text-muted">Periksa koneksi, lalu <button className="font-medium text-kon underline underline-offset-4" onClick={() => refetch()}>muat ulang</button>.</p></Page>
  if (!tree) return <Navigate to="/buat" replace />

  const actionsById = new Map(allActions(tree).map((a) => [a.id, a]))
  const banner = pendingRows.filter((s) => actionsById.has(s.action_id)).map((s) => ({ suggestion: s, action: actionsById.get(s.action_id) }))

  const handlers = {
    onAction: (cell) => navigate(`/aksi/${cell.action.id}`),
    onAspect: (aspect) => setDialog({ kind: 'aspect', aspect }),
    onAddAction: (aspect, slot) => setDialog({ kind: 'add-action', aspect, slot }),
    onAddAspect: (slot) => setDialog({ kind: 'aspect-title', slot }),
  }

  return (
    <Page>
      <GridHeader tree={tree} today={today} streak={streak} todayCount={model.today} />
      <SuggestionBanner items={banner} />
      <div className="mx-auto max-w-[56rem]">
        {desktop
          ? <MandalartGrid model={model} {...handlers} />
          : <MobileGrid model={model} zoomed={zoomed} setZoomed={setZoomed} {...handlers} />}
        <Legend />
      </div>

      {dialog?.kind === 'add-action' && <AddActionDialog target={dialog} today={today} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'aspect-title' && <AspectTitleDialog mandalartId={tree.id} slot={dialog.slot} initial={dialog.initial} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'aspect' && (
        <AspectSummaryDialog aspect={dialog.aspect} onClose={() => setDialog(null)}
          onRename={() => setDialog({ kind: 'aspect-title', slot: dialog.aspect.slot, initial: dialog.aspect.title })} />
      )}
    </Page>
  )
}

function Legend() {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        Konsistensi 7 hari
        {[1, 2, 3, 4].map((l) => <span key={l} className="size-3 rounded-[3px]" style={{ backgroundColor: `var(--level-${l})` }} aria-hidden />)}
        <span className="sr-only">: makin pekat makin konsisten</span>
      </span>
      <span className="flex items-center gap-1.5">
        <svg viewBox="0 0 20 20" className="size-3.5" aria-hidden><circle cx="10" cy="10" r="8.6" fill="none" stroke="var(--shu)" strokeWidth="1.8" /></svg>
        Tercapai hari ini
      </span>
    </div>
  )
}
