import { cn } from '@/lib/cn'

/** Radio-group segmented control. options: {value, label}[] */
export function Segmented({ label, value, options, onChange, className, size = 'md' }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-[var(--radius-control)] border border-rule bg-sunk p-1', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'pressable rounded-[7px] font-medium transition-[background-color,color,box-shadow] duration-150',
              size === 'sm' ? 'h-8 px-3 text-sm' : 'h-9 px-3.5 text-[0.9375rem]',
              active ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)]' : 'text-muted hover:text-ink',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
