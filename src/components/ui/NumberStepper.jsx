import { useId } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

const round2 = (n) => Math.round(n * 100) / 100

/**
 * Numeric input with ±1 / ±5 buttons. `value` null means "not logged".
 * @param {{label: string, value: number|null, unit?: string|null, onChange: (n: number|null) => void, disabled?: boolean, hideLabel?: boolean, className?: string}} props
 */
export function NumberStepper({ label, value, unit, onChange, disabled, hideLabel = true, className }) {
  const id = useId()
  const bump = (d) => onChange(round2(Math.max(0, (value ?? 0) + d)))
  const btn = 'pressable grid size-10 place-items-center sm:size-11 rounded-[var(--radius-control)] text-muted transition-[background-color,color,transform] duration-150 hover:bg-sunk hover:text-ink disabled:opacity-40'

  return (
    <div className={cn('flex items-center gap-0.5 sm:gap-1', className)}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mr-2 text-sm text-muted'}>{label}</label>
      <button type="button" className={cn(btn, 'hidden text-xs font-medium sm:grid')} onClick={() => bump(-5)} disabled={disabled} aria-label="Kurangi 5">−5</button>
      <button type="button" className={btn} onClick={() => bump(-1)} disabled={disabled} aria-label="Kurangi 1"><Minus className="size-4" aria-hidden /></button>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={value ?? ''}
          placeholder="—"
          disabled={disabled}
          onChange={(e) => onChange(e.target.value === '' ? null : Math.max(0, Number(e.target.value)))}
          className="numeral h-10 w-14 rounded-[var(--radius-control)] border border-ink/40 bg-transparent text-center text-[1.125rem] text-ink sm:h-11 sm:w-16 outline-none transition-[border-color] duration-150 [appearance:textfield] focus:border-ink [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>
      <button type="button" className={btn} onClick={() => bump(1)} disabled={disabled} aria-label="Tambah 1"><Plus className="size-4" aria-hidden /></button>
      <button type="button" className={cn(btn, 'hidden text-xs font-medium sm:grid')} onClick={() => bump(5)} disabled={disabled} aria-label="Tambah 5">+5</button>
      {unit && <span className="ml-0.5 max-w-16 truncate text-sm text-muted">{unit}</span>}
    </div>
  )
}
