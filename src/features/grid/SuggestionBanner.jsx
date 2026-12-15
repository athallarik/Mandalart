import { Link } from 'react-router'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { formatNumber } from '@/shared/lib/format'

/** Pending target suggestions, each pointing to its action page where it can be accepted. */
export function SuggestionBanner({ items }) {
  if (!items.length) return null
  return (
    <section aria-label="Saran target" className="flex flex-col gap-2">
      {items.map(({ suggestion: s, action }) => (
        <div key={s.id} className="flex items-center gap-3 rounded-[var(--radius-panel)] border-2 border-kon bg-surface px-4 py-3.5">
          {s.kind === 'up'
            ? <TrendingUp className="size-5 shrink-0 text-kon" strokeWidth={2.2} aria-hidden />
            : <TrendingDown className="size-5 shrink-0 text-kon" strokeWidth={2.2} aria-hidden />}
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-bold">{action.title}</span>
            {s.kind === 'up' ? ' udah konsisten. Naikin target ke ' : ' biar nggak putus, turunin dikit ke '}
            <span className="tabular font-bold">{formatNumber(Number(s.to_target))} {action.unit}</span>?
          </p>
          <Link to={`/aksi/${action.id}`}
            className="pressable inline-flex h-10 shrink-0 items-center rounded-[var(--radius-control)] bg-kon px-3.5 text-[0.8125rem] font-bold text-on-kon transition-[background-color,transform] duration-150 hover:bg-kon-hover">
            {s.kind === 'up' ? 'Naikin' : 'Turunin'}
          </Link>
        </div>
      ))}
    </section>
  )
}
