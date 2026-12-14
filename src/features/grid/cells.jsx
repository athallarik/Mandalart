import { Plus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Hanko } from './Hanko'

const pctLabel = (pct) => (pct == null ? 'belum ada data' : `konsistensi ${Math.round(pct * 100)}%`)
const pad = (n) => String(n).padStart(2, '0')

const base = 'pressable cell-in relative flex aspect-square w-full flex-col overflow-hidden text-left transition-[transform,background-color,outline-color] duration-150'
const hover = 'outline outline-2 -outline-offset-2 outline-transparent [@media(hover:hover)]:hover:outline-[var(--shu)] focus-visible:outline-[var(--shu)]'
const stagger = (i) => ({ '--i': i })

export function GoalCell({ title, compact, i = 0 }) {
  return (
    <div className={cn(base, 'justify-between bg-[var(--goal-bg)] p-2 text-[var(--goal-ink)] md:p-2.5')} style={stagger(i)}>
      <span className="label opacity-80">Tujuan</span>
      <span className={cn('display text-balance', compact ? 'line-clamp-4 text-[0.9375rem]' : 'line-clamp-4 text-[0.8125rem] xl:text-[0.9375rem]')}>{title}</span>
    </div>
  )
}

/** Aspect cell: numbered, its consistency set as a large numeral with a hairline meter. */
export function AspectCell({ title, pct, hue, count, onClick, selected, size = 'md', i = 0 }) {
  const lg = size === 'lg'
  const v = pct == null ? null : Math.round(pct * 100)
  return (
    <button type="button" onClick={onClick} title={title} style={stagger(i)}
      aria-label={`Aspek ${hue + 1}, ${title}, ${pctLabel(pct)}`}
      className={cn(base, hover, 'bg-surface text-ink', lg ? 'p-3' : 'p-1.5 md:p-2', selected && 'outline-[var(--ink)]')}>
      <span className="flex items-start justify-between">
        <span className={cn('numeral', lg ? 'text-[0.875rem]' : 'text-[0.6875rem]')}>{pad(hue + 1)}</span>
        {lg && count != null && <span className="label text-muted">{count} aksi</span>}
      </span>
      <span className={cn('mt-1 break-words font-bold leading-tight', lg ? 'line-clamp-2 text-[1rem]' : 'line-clamp-2 text-[0.6875rem] lg:text-[0.75rem]')}>{title}</span>
      <span className="mt-auto flex items-end justify-between">
        <span className={cn('numeral', lg ? 'text-[2.25rem]' : 'text-[1.125rem] lg:text-[1.375rem]')}>
          {v ?? '—'}{v != null && <span className="ml-0.5 align-top text-[0.45em] font-bold">%</span>}
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-rule" aria-hidden>
        <span className="block h-full bg-ink transition-[width] duration-500 ease-[var(--ease-out)]" style={{ width: `${v ?? 0}%` }} />
      </span>
    </button>
  )
}

export function EmptyAspectCell({ onClick, label = 'Tambah aspek', i = 0 }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} style={stagger(i)}
      className={cn(base, hover, 'items-center justify-center gap-1 bg-[var(--cell-empty)] text-muted hover:text-ink')}>
      <Plus className="size-4" strokeWidth={1.5} aria-hidden />
      <span className="label hidden sm:block">Aspek</span>
    </button>
  )
}

export function ActionCell({ cell, onClick, size = 'md', i = 0 }) {
  const { action, pct, level, doneToday, hasSuggestion } = cell
  const lg = size === 'lg'
  return (
    <button type="button" onClick={onClick} title={action.title} data-level={level} style={stagger(i)}
      aria-label={`${action.title}, ${pctLabel(pct)}${doneToday ? ', tercapai hari ini' : ''}${hasSuggestion ? ', ada saran target' : ''}`}
      className={cn(base, hover, 'dye', lg ? 'p-2.5' : 'p-1.5 md:p-2')}>
      <span className={cn('break-words leading-snug', lg ? 'line-clamp-4 pr-4 text-[0.875rem] font-medium' : 'line-clamp-3 pr-3 text-[0.625rem] md:text-[0.6875rem] xl:line-clamp-4 xl:text-[0.75rem]')}>{action.title}</span>
      <span className="mt-auto flex items-end justify-between gap-1">
        {action.type === 'milestone'
          ? <span className="label opacity-80">{action.completedOn ? 'Selesai' : 'Belum'}</span>
          : pct != null ? <span className={cn('numeral', lg ? 'text-[1.25rem]' : 'text-[0.8125rem] md:text-[0.9375rem]')}>{Math.round(pct * 100)}</span> : <span />}
        {hasSuggestion && (
          <span className="grid size-4 place-items-center bg-surface text-ink" aria-hidden>
            {cell.suggestionKind === 'down' ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
          </span>
        )}
      </span>
      {doneToday && <Hanko className="absolute right-1 top-1" size={lg ? 16 : 11} />}
    </button>
  )
}

export function EmptyActionCell({ onClick, i = 0 }) {
  return (
    <button type="button" onClick={onClick} aria-label="Tambah aksi" style={stagger(i)}
      className={cn(base, hover, 'group items-center justify-center bg-[var(--cell-empty)] text-muted')}>
      <Plus className="size-3.5 opacity-30 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-50" strokeWidth={1.5} aria-hidden />
    </button>
  )
}
