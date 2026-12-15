import { cn } from '@/shared/lib/cn'

/**
 * Mandalart 3x3 ring: for each visual cell (row-major), which slot sits there.
 * -1 is the centre. Slots go clockwise from the top-left.
 */
export const RING = [0, 1, 2, 7, -1, 3, 6, 5, 4]

/** Inline fill for a consistency level 0..4. */
export const levelStyle = (level) => ({ backgroundColor: `var(--level-${level})` })

/** How far back logs are loaded: enough for the 7-day grid and a visible streak. */
export const LOG_WINDOW_DAYS = 60

/** Shared block frame: a surface card holding a 3x3 of cells. */
export const blockClass = (kind) => cn(
  'grid grid-cols-3 gap-1 rounded-[var(--radius-panel)] bg-surface p-1 shadow-[var(--shadow-card)]',
  kind === 'core' ? 'border-2 border-ink' : 'border border-rule',
)
