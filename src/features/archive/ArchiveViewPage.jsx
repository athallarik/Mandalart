import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { minDate } from '@/domain/dates'
import { periodSummary } from '@/domain/summary'
import { useLogs, useMandalart, useToday } from '@/data/hooks'
import { useMediaQuery } from '@/shared/lib/useMediaQuery'
import { Page } from '@/shared/ui/Page'
import { Skeleton } from '@/shared/ui/Skeleton'
import { buildGridModel } from '@/features/grid/gridModel'
import { MandalartGrid } from '@/features/grid/MandalartGrid'
import { MobileGrid } from '@/features/grid/MobileGrid'
import { PeriodSummary } from './PeriodSummary'

export default function ArchiveViewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const today = useToday()
  const desktop = useMediaQuery('(min-width: 768px)')
  const [zoomed, setZoomed] = useState(null)
  const { data: tree, isLoading } = useMandalart(id)
  const end = tree ? minDate(minDate(tree.periodEnd, tree.archivedOn ?? tree.periodEnd), today) : null
  const logs = useLogs(tree, tree?.periodStart, end)

  const model = useMemo(() => tree && buildGridModel(tree, logs.byAction, { today: end, from: tree.periodStart, to: end }), [tree, logs.byAction, end])
  const summary = useMemo(() => tree && periodSummary(tree, logs.byAction, { ...tree, today }), [tree, logs.byAction, today])

  if (isLoading || logs.isLoading) return <Page width="max-w-[85rem]"><Skeleton className="h-96" /></Page>
  if (!tree) return <Page title="Arsip tidak ditemukan"><Link to="/arsip" className="font-medium text-kon underline underline-offset-4">Kembali ke Arsip</Link></Page>

  const handlers = { onAction: (cell) => navigate(`/aksi/${cell.action.id}?m=${tree.id}`), onAspect: () => {}, onAddAction: () => {}, onAddAspect: () => {} }

  return (
    <Page width="max-w-[85rem]">
      <Link to="/arsip" className="mb-3 inline-flex h-11 items-center gap-2 font-semibold text-muted transition-[color] duration-150 hover:text-ink"><ArrowLeft className="size-4" aria-hidden />Arsip</Link>
      <p className="label text-muted">Arsip</p>
      <h1 className="display mb-8 mt-1.5 text-[2.25rem] text-balance md:text-[3rem]">{tree.goal}</h1>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div>
          {desktop ? <MandalartGrid model={model} readOnly {...handlers} /> : <MobileGrid model={model} zoomed={zoomed} setZoomed={setZoomed} readOnly {...handlers} />}
          <p className="mt-4 text-xs text-muted">Makin hijau, makin konsisten sepanjang periode</p>
        </div>
        <PeriodSummary tree={tree} summary={summary} />
      </div>
    </Page>
  )
}
