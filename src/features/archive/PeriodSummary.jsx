import { formatDate, formatNumber } from '@/lib/format'

/** Whole-period recap. `summary` comes from periodSummary(). */
export function PeriodSummary({ tree, summary, heading = 'Ringkasan periode' }) {
  const { bestAspect, worstAspect, topGrowth, daysLogged, longestStreak } = summary
  return (
    <section className="rounded-[var(--radius-panel)] border border-rule bg-surface p-5 md:p-6" aria-labelledby="summary-h">
      <h2 id="summary-h" className="font-display text-[1.375rem] leading-tight md:text-[1.75rem]">{heading}</h2>
      <p className="mt-1 text-muted">{formatDate(tree.periodStart)} – {formatDate(tree.archivedOn && tree.archivedOn < tree.periodEnd ? tree.archivedOn : tree.periodEnd)}</p>
      <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Item label="Hari mencatat" value={<><span className="tabular">{daysLogged}</span> hari</>} />
        <Item label="Beruntun terpanjang" value={<><span className="tabular">{longestStreak}</span> hari</>} />
        {bestAspect && <Item label="Aspek paling konsisten" value={bestAspect.title} note={`${Math.round(bestAspect.pct * 100)}% hari tercapai`} />}
        {worstAspect && <Item label="Aspek yang paling perlu perhatian" value={worstAspect.title} note={`${Math.round(worstAspect.pct * 100)}% hari tercapai`} />}
      </dl>
      {topGrowth.length > 0 && (
        <div className="mt-6 border-t border-rule pt-5">
          <h3 className="text-sm font-medium text-muted">Target yang paling naik</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {topGrowth.map(({ action, pct }) => (
              <li key={action.id} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate">{action.title}</span>
                <span className="tabular shrink-0 text-muted">
                  {formatNumber(action.targetHistory[0].target)} → <span className="font-bold text-ink">{formatNumber(action.currentTarget)}</span> {action.unit}
                  <span className="ml-2 text-kon">+{Math.round(pct * 100)}%</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Item({ label, value, note }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-bold">{value}</dd>
      {note && <dd className="text-sm text-muted">{note}</dd>}
    </div>
  )
}
