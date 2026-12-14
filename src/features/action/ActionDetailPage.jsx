import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, Pencil } from 'lucide-react'
import { addDays, daysInRange, maxDate, minDate } from '@/domain/dates'
import { consistency } from '@/domain/achievement'
import { isPeriodOver } from '@/domain/summary'
import { allActions } from '@/data/mappers'
import { useActiveMandalart, useLogs, useMandalart, useSuggestions, useToday } from '@/data/hooks'
import { formatDate, formatNumber } from '@/lib/format'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/Button'
import { Segmented } from '@/components/ui/Segmented'
import { Skeleton } from '@/components/ui/Skeleton'
import { buildChartSeries, targetGrowth } from './chartModel'
import { StepChart } from './StepChart'
import { DayStrip } from './DayStrip'
import { SuggestionCard } from './SuggestionCard'
import { EditActionDialog } from './EditActionDialog'

const pct = (v) => (v == null ? '—' : `${Math.round(v * 100)}%`)
const TYPE_LABEL = { numeric: 'Angka', boolean: 'Ya / tidak', milestone: 'Sekali jadi' }

export default function ActionDetailPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const archivedId = params.get('m')
  const today = useToday()
  const active = useActiveMandalart()
  const archived = useMandalart(archivedId)
  const tree = archivedId ? archived.data : active.data
  const loading = archivedId ? archived.isLoading : active.isLoading
  const [range, setRange] = useState('30')
  const [editing, setEditing] = useState(false)

  const found = useMemo(() => {
    if (!tree) return null
    const action = allActions(tree).find((a) => a.id === id)
    const aspect = tree.aspects.find((a) => a.id === action?.aspectId)
    return action ? { action, aspect } : null
  }, [tree, id])

  const end = tree ? minDate(today, tree.periodEnd) : today
  const from = tree ? (range === '30' ? maxDate(tree.periodStart, addDays(end, -29)) : tree.periodStart) : null
  const logs = useLogs(tree, from, end)
  const suggestions = useSuggestions(tree)

  if (loading) return <Page><Skeleton className="h-80" /></Page>
  if (!found) {
    return <Page title="Aksi tidak ditemukan"><Link to="/" className="font-medium text-kon underline underline-offset-4">Kembali ke Mandalart</Link></Page>
  }

  const { action, aspect } = found
  const readOnly = Boolean(archivedId) || Boolean(action.removedOn) || tree.status !== 'active' || isPeriodOver(tree, today)
  const byDate = logs.byAction.get(action.id) ?? new Map()
  const pending = !readOnly && (suggestions.data ?? []).find((s) => s.action_id === action.id && s.resolved == null)
  const growth = targetGrowth(action)
  const c7 = consistency(action, byDate, { from: addDays(end, -6), to: end, today })
  const c30 = consistency(action, byDate, { from: addDays(end, -29), to: end, today })

  return (
    <Page width="max-w-3xl">
      <Link to={archivedId ? `/arsip/${archivedId}` : '/'} className="mb-4 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-kon">
        <ArrowLeft className="size-4" aria-hidden />
        {aspect && <span data-hue={aspect.position} className="dye-dot size-2.5 rounded-full" aria-hidden />}
        {aspect?.title ?? 'Kembali'}
      </Link>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[1.375rem] font-bold leading-tight text-balance md:text-[1.75rem]">{action.title}</h1>
          <p className="mt-1 text-muted">
            {TYPE_LABEL[action.type]}
            {action.type === 'numeric' && <> · target sekarang <span className="tabular text-ink">{formatNumber(action.currentTarget)} {action.unit}</span></>}
            {action.removedOn && <> · dihapus {formatDate(action.removedOn)}</>}
          </p>
        </div>
        {!readOnly && <Button variant="secondary" size="sm" onClick={() => setEditing(true)}><Pencil className="size-4" strokeWidth={1.75} aria-hidden />Ubah</Button>}
      </div>

      {pending && <div className="mb-6"><SuggestionCard suggestion={pending} action={action} today={today} /></div>}

      {action.type === 'milestone' ? (
        <section className="rounded-[var(--radius-panel)] border border-rule bg-surface p-5">
          <p className="text-lg font-bold">{action.completedOn ? `Selesai ${formatDate(action.completedOn)}` : 'Belum selesai'}</p>
          <p className="mt-1 text-muted">Tandai selesai dari halaman Catat saat sudah tercapai.</p>
        </section>
      ) : (
        <>
          <dl className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Stat label="Konsistensi 7 hari" value={pct(c7)} />
            <Stat label="Konsistensi 30 hari" value={pct(c30)} />
            {growth && (
              <Stat label="Target" value={`${formatNumber(growth.from)} → ${formatNumber(growth.to)}`}
                note={growth.pct ? `${growth.pct > 0 ? '+' : ''}${Math.round(growth.pct * 100)}% sejak awal` : 'belum berubah'} />
            )}
          </dl>
          <section className="rounded-[var(--radius-panel)] border border-rule bg-surface p-4 md:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold">{action.type === 'numeric' ? 'Target vs catatan' : 'Riwayat'}</h2>
              <Segmented label="Rentang" size="sm" value={range} onChange={setRange}
                options={[{ value: '30', label: '30 hari' }, { value: 'all', label: 'Seluruh periode' }]} />
            </div>
            {action.type === 'numeric'
              ? (
                <>
                  <StepChart series={buildChartSeries(action, byDate, from, end)} unit={action.unit} />
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-kon" aria-hidden />Target</span>
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-kon" aria-hidden />Tercapai</span>
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-[1.75px] border-kon" aria-hidden />Di bawah target</span>
                  </p>
                </>
              )
              : <DayStrip action={action} logsByDate={byDate} today={today} dates={daysInRange(from, end)} />}
          </section>
        </>
      )}

      {editing && <EditActionDialog action={action} today={today} onClose={() => setEditing(false)} />}
    </Page>
  )
}

function Stat({ label, value, note }) {
  return (
    <div className="rounded-[var(--radius-panel)] border border-rule bg-surface px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="tabular mt-0.5 text-lg font-bold">{value}</dd>
      {note && <dd className="text-xs text-muted">{note}</dd>}
    </div>
  )
}
