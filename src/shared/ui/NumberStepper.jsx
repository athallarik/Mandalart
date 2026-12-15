import { useId } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

const round2 = (n) => Math.round(n * 100) / 100

/**
 * Numeric input with ±1 (and ±5 on wider screens) inside one bordered pill. `value` null means "not logged".
 * @param {{label: string, value: number|null, unit?: string|null, onChange: (n: number|null) => void, disabled?: boolean, hideLabel?: boolean, className?: string}} props
 */
export function NumberStepper({ label, value, unit, onChange, disabled, hideLabel = true, className }) {
  const id = useId()
  const bump = (d) => onChange(round2(Math.max(0, (value ?? 0) + d)))
  const btn = 'pressable grid h-11 w-10 place-items-center text-muted transition-[background-color,color,transform] duration-150 hover:bg-sunk hover:text-ink disabled:opacity-40'

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mr-2 text-sm text-muted'}>{label}</label>
      <div className="flex items-center overflow-hidden rounded-[var(--radius-control)] border border-[#d9cdb9] bg-white">
        <button type="button" className={cn(btn, 'hidden text-xs font-semibold sm:grid')} onClick={() => bump(-5)} disabled={disabled} aria-label="Kurangi 5">−5</button>
        <button type="button" className={btn} onClick={() => bump(-1)} disabled={disabled} aria-label="Kurangi 1"><Minus className="size-4" aria-hidden /></button>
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
          className="numeral h-11 w-12 bg-transparent text-center text-[1.375rem] text-ink outline-none placeholder:text-rule-strong [appearance:textfield] focus:bg-kon-tint/40 [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button type="button" className={btn} onClick={() => bump(1)} disabled={disabled} aria-label="Tambah 1"><Plus className="size-4" aria-hidden /></button>
        <button type="button" className={cn(btn, 'hidden text-xs font-semibold sm:grid')} onClick={() => bump(5)} disabled={disabled} aria-label="Tambah 5">+5</button>
      </div>
      {unit && <span className="max-w-16 truncate text-sm text-muted">{unit}</span>}
    </div>
  )
}
