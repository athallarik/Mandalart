import { Plus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Hanko } from './Hanko'

const pctLabel = (pct) => (pct == null ? 'belum ada data' : `konsistensi ${Math.round(pct * 100)}%`)

const base = 'pressable cell-in relative flex aspect-square w-full flex-col overflow-hidden rounded-[var(--radius-cell)] text-left transition-[transform,box-shadow,background-color] duration-150'
const hover = '[@media(hover:hover)]:hover:shadow-[0_0_0_2px_var(--ink)] [@media(hover:hover)]:hover:z-10'
const stagger = (i) => ({ '--i': i })

export function GoalCell({ title, compact, i = 0 }) {
  return (
    <div className={cn(base, 'items-center justify-center bg-[var(--goal-bg)] p-2 text-center text-[var(--goal-ink)]')} style={stagger(i)}>
      <span className={cn('font-display leading-tight text-balance', compact ? 'line-clamp-4 text-[0.8125rem]' : 'line-clamp-5 text-[0.9375rem] md:line-clamp-4 md:text-[0.75rem] xl:text-[0.8125rem]')}>{title}</span>
      <span className="sr-only">, tujuan utama</span>
    </div>
  )
}

/** Aspect cell: always shows its own dye colour; consistency appears as a meter. */
export function AspectCell({ title, pct, hue, count, onClick, selected, size = 'md', i = 0 }) {
  const lg = size === 'lg'
  return (
    <button type="button" onClick={onClick} title={title} data-hue={hue} style={stagger(i)}
      aria-label={`Aspek ${title}, ${pctLabel(pct)}`}
      className={cn(base, hover, 'dye-solid justify-between', lg ? 'p-3' : 'p-1.5 md:p-2', selected && 'shadow-[0_0_0_2px_var(--ink)]')}>
      <span className={cn('w-full break-words font-bold leading-tight',
        lg ? 'line-clamp-3 text-[1rem]' : 'line-clamp-2 text-[0.6875rem] lg:text-[0.75rem] xl:text-[0.8125rem]')}>{title}</span>
      <span className="flex w-full flex-col gap-1">
        <span className={cn('flex items-baseline justify-between tabular opacity-90', lg ? 'text-[0.8125rem]' : 'text-[0.625rem] md:text-[0.6875rem]')}>
          <span>{pct == null ? '—' : `${Math.round(pct * 100)}%`}</span>
          {lg && count != null && <span className="opacity-80">{count} aksi</span>}
        </span>
        <span className="h-1 w-full overflow-hidden rounded-full bg-current/20" aria-hidden>
          <span className="block h-full rounded-full bg-current transition-[width] duration-500 ease-[var(--ease-out)]" style={{ width: `${Math.round((pct ?? 0) * 100)}%` }} />
        </span>
      </span>
    </button>
  )
}

export function EmptyAspectCell({ onClick, label = 'Tambah aspek', i = 0 }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} style={stagger(i)}
      className={cn(base, 'items-center justify-center gap-1 border border-dashed border-rule-strong bg-transparent text-muted hover:border-ink hover:text-ink')}>
      <Plus className="size-4" aria-hidden />
      <span className="hidden text-[0.6875rem] font-medium sm:block">Aspek</span>
    </button>
  )
}

export function ActionCell({ cell, hue, onClick, size = 'md', i = 0 }) {
  const { action, pct, level, doneToday, hasSuggestion } = cell
  const lg = size === 'lg'
  return (
    <button type="button" onClick={onClick} title={action.title} data-hue={hue} data-level={level} style={stagger(i)}
      aria-label={`${action.title}, ${pctLabel(pct)}${doneToday ? ', tercapai hari ini' : ''}${hasSuggestion ? ', ada saran target' : ''}`}
      className={cn(base, hover, 'dye', lg ? 'p-2.5' : 'p-1.5 md:p-2')}>
      <span lang="id" className={cn('leading-snug break-words hyphens-auto', lg ? 'line-clamp-4 text-[0.875rem] font-medium' : 'line-clamp-3 text-[0.6875rem] md:text-[0.75rem] xl:line-clamp-4', doneToday && 'pr-4')}>{action.title}</span>
      <span className="mt-auto flex items-end justify-between gap-1">
        {action.type === 'milestone'
          ? <span className="text-[0.625rem] opacity-75 md:text-[0.6875rem]">{action.completedOn ? 'Selesai' : 'Belum'}</span>
          : pct != null ? <span className="tabular text-[0.625rem] opacity-75 md:text-[0.6875rem]">{Math.round(pct * 100)}%</span> : <span />}
        {hasSuggestion && (
          <span className="grid size-4 place-items-center rounded-full bg-surface text-ink shadow-sm" aria-hidden>
            {cell.suggestionKind === 'down' ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
          </span>
        )}
      </span>
      {doneToday && <Hanko className="absolute right-1 top-1" size={lg ? 22 : 16} />}
    </button>
  )
}

export function EmptyActionCell({ onClick, hue, i = 0 }) {
  return (
    <button type="button" onClick={onClick} aria-label="Tambah aksi" data-hue={hue} style={stagger(i)}
      className={cn(base, 'group items-center justify-center bg-[var(--cell-empty)] text-muted hover:text-ink focus-visible:text-ink [@media(hover:hover)]:hover:shadow-[0_0_0_1px_var(--rule-strong)]')}>
      <Plus className="size-4 opacity-35 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-60" aria-hidden />
    </button>
  )
}
