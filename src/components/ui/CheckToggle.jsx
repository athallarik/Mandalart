import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

/** One-tap yes/no control. */
export function CheckToggle({ label, checked, onChange, disabled, className }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'pressable grid size-11 place-items-center rounded-[var(--radius-control)] border transition-[background-color,border-color,transform] duration-150',
        checked ? 'border-kon bg-kon text-on-kon' : 'border-rule-strong bg-surface text-transparent hover:border-kon',
        'disabled:opacity-40',
        className,
      )}
    >
      <Check className="size-5" strokeWidth={2.25} aria-hidden />
    </button>
  )
}
