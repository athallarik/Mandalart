import { cn } from '@/lib/cn'

/** Radio-group segmented control. options: {value, label}[] */
export function Segmented({ label, value, options, onChange, className, size = 'md' }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex border border-ink', className)}>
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
              'pressable label transition-[background-color,color] duration-150 [&+&]:border-l [&+&]:border-ink',
              size === 'sm' ? 'h-11 px-3 md:h-9' : 'h-11 px-4',
              active ? 'bg-ink text-paper' : 'text-ink hover:bg-sunk',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
