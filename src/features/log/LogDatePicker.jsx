import { cn } from '@/lib/cn'
import { addDays } from '@/domain/dates'

const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' })
const label = (d, today) => {
  if (d === today) return 'Hari ini'
  if (d === addDays(today, -1)) return 'Kemarin'
  const [y, m, dd] = d.split('-').map(Number)
  return `${dayName.format(new Date(Date.UTC(y, m - 1, dd)))} ${dd}`
}

export function LogDatePicker({ dates, value, today, onChange }) {
  return (
    <div role="radiogroup" aria-label="Tanggal catatan" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
      {dates.map((d) => (
        <button key={d} type="button" role="radio" aria-checked={d === value} onClick={() => onChange(d)}
          className={cn(
            'pressable h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-[background-color,border-color,color] duration-150',
            d === value ? 'border-ink bg-ink text-paper' : 'border-rule bg-surface text-muted hover:text-ink',
          )}>
          {label(d, today)}
        </button>
      ))}
    </div>
  )
}
