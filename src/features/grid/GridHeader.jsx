import { daysBetween } from '@/domain/dates'
import { formatDate, formatWeekday } from '@/lib/format'

export function GridHeader({ tree, today }) {
  const left = daysBetween(today, tree.periodEnd)
  return (
    <header className="min-w-0">
      <p className="text-sm font-medium text-muted">{formatWeekday(today)}</p>
      <h1 className="mt-1 font-display text-[1.75rem] leading-[1.15] text-balance md:text-[2.25rem]">{tree.goal}</h1>
      <p className="mt-2 text-sm text-muted">
        {left >= 0
          ? <>Sisa <span className="tabular font-medium text-ink">{left}</span> hari · sampai {formatDate(tree.periodEnd)}</>
          : <>Periode berakhir {formatDate(tree.periodEnd)}</>}
      </p>
    </header>
  )
}
