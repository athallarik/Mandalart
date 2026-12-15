import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

/** One-tap yes/no control: an empty box that fills sage when done. */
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
        'pressable grid size-11 place-items-center rounded-[var(--radius-control)] transition-[background-color,border-color,transform] duration-150',
        checked ? 'bg-done text-on-done' : 'border-[1.5px] border-[#d9cdb9] bg-white text-transparent hover:border-ink/50',
        'disabled:opacity-40',
        className,
      )}
    >
      <Check className="size-5" strokeWidth={3} aria-hidden />
    </button>
  )
}
