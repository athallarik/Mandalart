import { daysBetween } from '@/domain/dates'
import { formatDate, formatWeekday } from '@/lib/format'

export function GridHeader({ tree, today }) {
  const left = daysBetween(today, tree.periodEnd)
  return (
    <header className="min-w-0">
      <p className="label text-muted">{formatWeekday(today)}</p>
      <h1 className="display mt-2 text-[2.25rem] text-balance md:text-[3.25rem]">{tree.goal}</h1>
      <p className="label mt-3 flex flex-wrap gap-x-3 text-muted">
        {left >= 0
          ? <><span><span className="text-ink tabular">{left}</span> hari lagi</span><span aria-hidden>—</span><span>sampai {formatDate(tree.periodEnd)}</span></>
          : <span>Periode berakhir {formatDate(tree.periodEnd)}</span>}
      </p>
    </header>
  )
}
