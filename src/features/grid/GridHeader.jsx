import { Flame } from 'lucide-react'
import { daysBetween } from '@/domain/dates'
import { formatDate } from '@/lib/format'

export function GridHeader({ tree, today, streak, todayCount }) {
  const left = daysBetween(today, tree.periodEnd)
  return (
    <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[1.75rem] leading-tight text-balance md:text-[2.25rem]">{tree.goal}</h1>
        <p className="mt-2 text-muted">
          {left >= 0 ? <>Sisa <span className="tabular font-medium text-ink">{left}</span> hari · sampai {formatDate(tree.periodEnd)}</> : <>Periode berakhir {formatDate(tree.periodEnd)}</>}
        </p>
      </div>
      <dl className="flex shrink-0 gap-2">
        <div className="flex min-w-28 flex-col rounded-[var(--radius-panel)] border border-rule bg-surface px-4 py-2.5">
          <dt className="text-xs text-muted">Hari ini</dt>
          <dd className="tabular text-lg font-bold">{todayCount.done}<span className="text-sm font-normal text-muted"> / {todayCount.total} aksi</span></dd>
        </div>
        <div className="flex min-w-28 flex-col rounded-[var(--radius-panel)] border border-rule bg-surface px-4 py-2.5">
          <dt className="text-xs text-muted">Beruntun</dt>
          <dd className="flex items-center gap-1.5 text-lg font-bold">
            <Flame className={streak > 0 ? 'size-4 text-shu' : 'size-4 text-muted'} strokeWidth={2} aria-hidden />
            <span className="tabular">{streak}</span><span className="text-sm font-normal text-muted">hari</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
