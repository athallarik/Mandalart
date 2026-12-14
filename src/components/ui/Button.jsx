import { cn } from '@/lib/cn'
import { Loader2 } from 'lucide-react'

const variants = {
  primary: 'bg-kon text-on-kon hover:bg-kon-hover',
  signal: 'bg-shu text-on-shu hover:bg-shu-hover',
  secondary: 'bg-transparent text-ink border border-ink hover:bg-ink hover:text-paper',
  ghost: 'text-ink hover:bg-sunk',
  quiet: 'text-muted hover:text-ink hover:bg-sunk',
  danger: 'bg-surface text-danger border border-rule hover:border-danger',
}
const sizes = {
  sm: 'h-11 md:h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-[0.9375rem] gap-2',
  lg: 'h-12 px-5 text-base gap-2',
  icon: 'h-11 w-11 justify-center',
}

export function Button({ variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props }) {
  return (
    <button
      className={cn(
        'pressable inline-flex items-center justify-center rounded-[var(--radius-control)] font-semibold',
        'transition-[background-color,border-color,color,transform,translate] duration-150 ease-[var(--ease-out)] [@media(hover:hover)]:hover:enabled:-translate-y-px',
        'disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
