import { Link } from 'react-router'
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react'
import { formatNumber } from '@/lib/format'

export function SuggestionBanner({ items }) {
  if (!items.length) return null
  return (
    <section aria-label="Saran target" className="mb-6 rounded-[var(--radius-panel)] border border-rule bg-kon-tint p-1">
      <ul className="flex flex-col">
        {items.map(({ suggestion: s, action }) => (
          <li key={s.id}>
            <Link to={`/aksi/${action.id}`} className="pressable flex items-center gap-3 rounded-[10px] px-3 py-2.5 hover:bg-surface/60">
              {s.kind === 'up'
                ? <TrendingUp className="size-5 shrink-0 text-kon" strokeWidth={1.75} aria-hidden />
                : <TrendingDown className="size-5 shrink-0 text-kon" strokeWidth={1.75} aria-hidden />}
              <span className="min-w-0 flex-1 text-[0.9375rem]">
                <span className="font-medium">{action.title}</span>
                <span className="text-muted">
                  {s.kind === 'up' ? ' — udah konsisten. Naikin ke ' : ' — turunin dikit ke '}
                  <span className="tabular font-medium text-ink">{formatNumber(Number(s.to_target))} {action.unit}</span>?
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
