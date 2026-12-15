import { daysBetween } from '@/domain/dates'
import { formatDate } from '@/shared/lib/format'

export function GridHeader({ tree, today }) {
  const left = daysBetween(today, tree.periodEnd)
  return (
    <header className="min-w-0">
      <p className="label text-muted">
        {left >= 0
          ? <>Tujuan · <span className="tabular text-ink">{left}</span> hari lagi · sampai {formatDate(tree.periodEnd)}</>
          : <>Periode berakhir {formatDate(tree.periodEnd)}</>}
      </p>
      <h1 className="display mt-2.5 text-[2.25rem] text-balance md:text-[3.25rem]">{tree.goal}</h1>
    </header>
  )
}
