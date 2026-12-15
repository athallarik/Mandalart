import { isAchieved } from '@/domain/achievement'
import { formatShortDate } from '@/shared/lib/format'
import { cn } from '@/shared/lib/cn'

/** Calendar strip for yes/no actions: one dyed square per day. */
export function DayStrip({ action, logsByDate, dates, today }) {
  return (
    <ul className="grid max-w-2xl grid-cols-7 gap-1.5 md:grid-cols-14" aria-label="Riwayat harian">
      {dates.map((d) => {
        const before = d < action.createdOn
        const ok = !before && isAchieved(action, logsByDate.get(d), d)
        return (
          <li key={d} title={formatShortDate(d)}
            className={cn('aspect-square rounded-[var(--radius-cell)]', before ? 'opacity-30' : '', d === today && 'shadow-[0_0_0_2px_var(--kon)]')}
            style={{ backgroundColor: ok ? 'var(--level-4)' : 'var(--level-0)' }}>
            <span className="sr-only">{formatShortDate(d)}: {before ? 'belum ada' : ok ? 'tercapai' : 'tidak'}</span>
          </li>
        )
      })}
    </ul>
  )
}
