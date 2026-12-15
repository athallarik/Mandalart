import { Plus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Hanko } from './Hanko'

const pctLabel = (pct) => (pct == null ? 'belum ada data' : `konsistensi ${Math.round(pct * 100)}%`)
const pad = (n) => String(n).padStart(2, '0')

const base = 'pressable cell-in relative flex aspect-square w-full flex-col overflow-hidden rounded-[var(--radius-cell)] text-left transition-[transform,background-color,outline-color] duration-150'
const hover = 'outline outline-2 -outline-offset-2 outline-transparent [@media(hover:hover)]:hover:outline-[var(--kon)] focus-visible:outline-[var(--kon)]'
const stagger = (i) => ({ '--i': i })

export function GoalCell({ title, compact, i = 0 }) {
  return (
    <div className={cn(base, 'justify-between bg-[var(--goal-bg)] p-2 text-[var(--goal-ink)] md:p-2.5')} style={stagger(i)}>
      <span className="label text-[0.625rem] text-white/80">Tujuan</span>
      <span className={cn('font-bold leading-tight text-balance', compact ? 'line-clamp-4 text-[0.9375rem]' : 'line-clamp-3 text-[0.6875rem] xl:text-[0.8125rem]')}>{title}</span>
    </div>
  )
}

/** Aspect cell: numbered, its consistency as a large numeral over a terracotta meter. */
export function AspectCell({ title, pct, hue, count, onClick, selected, size = 'md', i = 0 }) {
  const lg = size === 'lg'
  const v = pct == null ? null : Math.round(pct * 100)
  return (
    <button type="button" onClick={onClick} title={title} style={stagger(i)}
      aria-label={`Aspek ${hue + 1}, ${title}, ${pctLabel(pct)}`}
      className={cn(base, hover, 'bg-surface text-ink', lg ? 'p-3' : 'p-1.5 md:p-2', selected && 'outline-[var(--ink)]')}>
      <span className="flex items-start justify-between">
        <span className={cn('numeral text-kon', lg ? 'text-[1rem]' : 'text-[0.75rem]')}>{pad(hue + 1)}</span>
        {lg && count != null && <span className="label text-muted">{count} aksi</span>}
      </span>
      <span className={cn('mt-1 break-words font-bold leading-tight', lg ? 'line-clamp-2 text-[1rem]' : 'line-clamp-2 text-[0.6875rem] lg:text-[0.75rem]')}>{title}</span>
      <span className="mt-auto flex items-end justify-between pb-1">
        <span className={cn('numeral', lg ? 'text-[2.25rem]' : 'text-[1.125rem] lg:text-[1.375rem]')}>
          {v ?? '—'}{v != null && <span className="ml-0.5 text-[0.6em]">%</span>}
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-sunk" aria-hidden>
        <span className="block h-full bg-kon transition-[width] duration-500 ease-[var(--ease-out)]" style={{ width: `${v ?? 0}%` }} />
      </span>
    </button>
  )
}

export function EmptyAspectCell({ onClick, label = 'Tambah aspek', i = 0 }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} style={stagger(i)}
      className={cn(base, hover, 'items-center justify-center gap-1 border-[1.5px] border-dashed border-rule-strong bg-[var(--cell-empty)] text-muted hover:text-ink')}>
      <Plus className="size-4" strokeWidth={1.75} aria-hidden />
      <span className="hidden text-[0.6875rem] font-semibold sm:block">Aspek</span>
    </button>
  )
}

export function ActionCell({ cell, onClick, size = 'md', i = 0 }) {
  const { action, pct, level, doneToday, hasSuggestion } = cell
  const lg = size === 'lg'
  return (
    <button type="button" onClick={onClick} title={action.title} data-level={level} style={stagger(i)}
      aria-label={`${action.title}, ${pctLabel(pct)}${doneToday ? ', tercapai hari ini' : ''}${hasSuggestion ? ', ada saran target' : ''}`}
      className={cn(base, hover, 'dye', lg ? 'p-2.5' : 'p-1.5 md:p-2', doneToday && 'shadow-[inset_0_0_0_3px_var(--done)]')}>
      <span className={cn('break-words font-medium leading-snug', lg ? 'line-clamp-4 pr-4 text-[0.875rem]' : 'line-clamp-3 pr-3 text-[0.625rem] md:text-[0.6875rem] xl:text-[0.75rem]')}>{action.title}</span>
      <span className="mt-auto flex items-end justify-between gap-1">
        {action.type === 'milestone'
          ? <span className="text-[0.625rem] font-semibold opacity-80">{action.completedOn ? 'Selesai' : 'Belum'}</span>
          : pct != null ? <span className={cn('numeral', lg ? 'text-[1.375rem]' : 'text-[0.875rem] md:text-[1rem]')}>{Math.round(pct * 100)}</span> : <span />}
        {hasSuggestion && (
          <span className="grid size-4 place-items-center rounded-full bg-surface text-kon" aria-hidden>
            {cell.suggestionKind === 'down' ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
          </span>
        )}
      </span>
      {doneToday && <Hanko className="absolute right-1 top-1" size={lg ? 16 : 12} />}
    </button>
  )
}

export function EmptyActionCell({ onClick, i = 0 }) {
  return (
    <button type="button" onClick={onClick} aria-label="Tambah aksi" style={stagger(i)}
      className={cn(base, hover, 'group items-center justify-center bg-[var(--cell-empty)] text-muted')}>
      <Plus className="size-3.5 opacity-30 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-50" strokeWidth={1.75} aria-hidden />
    </button>
  )
}
