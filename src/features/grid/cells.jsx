import { Plus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Hanko } from './Hanko'
import { levelStyle } from './layout'

const LEVEL_TEXT = ['text-ink', 'text-ink', 'text-ink', 'text-[var(--on-level-3)]', 'text-[var(--on-level-strong)]']
const pctLabel = (pct) => (pct == null ? 'belum ada data' : `konsistensi ${Math.round(pct * 100)}%`)

const base = 'pressable relative flex aspect-square w-full flex-col overflow-hidden rounded-[var(--radius-cell)] p-1.5 text-left transition-[transform,box-shadow,background-color] duration-150 md:p-2'
const hover = '[@media(hover:hover)]:hover:shadow-[0_0_0_2px_var(--kon)]'

export function GoalCell({ title, level, compact }) {
  return (
    <div className={cn(base, 'items-center justify-center bg-kon p-2 text-center text-on-kon')}>
      <span className={cn('font-display leading-tight text-balance', compact ? 'line-clamp-4 text-[0.8125rem]' : 'line-clamp-5 text-[0.9375rem] md:line-clamp-4 md:text-[0.75rem] lg:text-[0.8125rem]')}>{title}</span>
      <span className="sr-only">, tujuan utama, level {level}</span>
    </div>
  )
}

export function AspectCell({ title, pct, level, onClick, selected, size = 'md' }) {
  return (
    <button type="button" onClick={onClick} title={title} aria-label={`Aspek ${title}, ${pctLabel(pct)}`}
      className={cn(base, hover, 'items-center justify-center border-2 border-kon text-center', LEVEL_TEXT[level], selected && 'shadow-[0_0_0_2px_var(--kon)]')}
      style={levelStyle(level)}>
      <span lang="id" className={cn('w-full break-words font-bold leading-tight text-balance hyphens-auto', size === 'lg' ? 'line-clamp-3 text-[0.9375rem]' : 'line-clamp-2 text-[0.75rem] xl:line-clamp-3 xl:text-[0.8125rem]')}>{title}</span>
      {pct != null && <span className="tabular mt-0.5 text-[0.6875rem] opacity-80">{Math.round(pct * 100)}%</span>}
    </button>
  )
}

export function EmptyAspectCell({ onClick, label = 'Tambah aspek' }) {
  return (
    <button type="button" onClick={onClick} aria-label={label}
      className={cn(base, 'items-center justify-center border border-dashed border-rule-strong bg-transparent text-muted hover:border-kon hover:text-kon')}>
      <Plus className="size-4" aria-hidden />
    </button>
  )
}

export function ActionCell({ cell, onClick, size = 'md' }) {
  const { action, pct, level, doneToday, hasSuggestion } = cell
  return (
    <button type="button" onClick={onClick} title={action.title}
      aria-label={`${action.title}, ${pctLabel(pct)}${doneToday ? ', tercapai hari ini' : ''}${hasSuggestion ? ', ada saran target' : ''}`}
      className={cn(base, hover, LEVEL_TEXT[level])} style={levelStyle(level)}>
      <span lang="id" className={cn('leading-snug break-words hyphens-auto', size === 'lg' ? 'line-clamp-4 text-[0.875rem]' : 'line-clamp-3 text-[0.6875rem] md:text-[0.75rem] xl:line-clamp-4', doneToday && 'pr-4')}>{action.title}</span>
      <span className="mt-auto flex items-end justify-between gap-1">
        {action.type === 'milestone'
          ? <span className="text-[0.625rem] opacity-75 md:text-[0.6875rem]">{action.completedOn ? 'Selesai' : 'Belum'}</span>
          : pct != null ? <span className="tabular text-[0.625rem] opacity-75 md:text-[0.6875rem]">{Math.round(pct * 100)}%</span> : <span />}
        {hasSuggestion && (
          <span className="grid size-4 place-items-center rounded-full bg-surface text-kon" aria-hidden>
            {cell.suggestionKind === 'down' ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
          </span>
        )}
      </span>
      {doneToday && <Hanko className="absolute right-1 top-1" size={size === 'lg' ? 22 : 16} />}
    </button>
  )
}

export function EmptyActionCell({ onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label="Tambah aksi"
      className={cn(base, 'group items-center justify-center bg-[var(--level-0)] text-muted hover:text-kon focus-visible:text-kon [@media(hover:hover)]:hover:shadow-[0_0_0_1px_var(--rule-strong)]')}>
      <Plus className="size-4 opacity-30 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-60" aria-hidden />
    </button>
  )
}
