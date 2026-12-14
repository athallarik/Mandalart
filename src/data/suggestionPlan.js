import { todayInTz } from '@/domain/dates'
import { evaluateSuggestion } from '@/domain/overload'
import { isPeriodOver } from '@/domain/summary'

/**
 * Which suggestion rows to insert now.
 * @param {*} tree mandalart tree from toMandalartTree
 * @param {Map<string, Map<string, import('@/domain/achievement').Log>>} logsByAction
 * @param {{action_id: string, resolved: string|null, resolved_at: string|null}[]} suggestionRows
 * @param {{today: string, tz: string}} ctx
 */
export function planSuggestions(tree, logsByAction, suggestionRows, { today, tz }) {
  const out = []
  if (tree.periodEnd && isPeriodOver(tree, today)) return out
  for (const aspect of tree.aspects) {
    for (const action of aspect.actions) {
      if (!action || action.type !== 'numeric') continue
      const rows = suggestionRows.filter((s) => s.action_id === action.id)
      const hasPending = rows.some((s) => s.resolved == null)
      const lastDismissedOn = rows
        .filter((s) => s.resolved === 'dismissed' && s.resolved_at)
        .map((s) => todayInTz(tz, new Date(s.resolved_at)))
        .sort()
        .at(-1) ?? null
      const lastTargetChangeOn = action.targetHistory.map((h) => h.effectiveFrom).sort().at(-1) ?? null
      const s = evaluateSuggestion(action, logsByAction.get(action.id) ?? new Map(), {
        today, lastTargetChangeOn, lastDismissedOn, hasPending,
      })
      if (s) out.push({ action_id: action.id, kind: s.kind, from_target: s.from, to_target: s.to })
    }
  }
  return out
}
