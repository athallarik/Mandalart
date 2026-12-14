import { useId } from 'react'
import { cn } from '@/lib/cn'

export const inputClass =
  'h-11 w-full rounded-[var(--radius-control)] border border-rule bg-surface px-3 text-ink placeholder:text-muted/70 outline-none transition-[border-color] duration-150 focus:border-kon disabled:opacity-50 aria-[invalid=true]:border-danger'

/** Labelled input with optional hint and error. Children receive {id, describedBy}. */
export function Field({ label, hint, error, className, children }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && !error && <p id={hintId} className="text-sm text-muted">{hint}</p>}
      {error && <p id={errId} className="text-sm text-danger" role="alert">{error}</p>}
    </div>
  )
}

export function TextInput({ className, ...props }) {
  return <input className={cn(inputClass, className)} {...props} />
}
