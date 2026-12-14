import { addDays, daysBetween } from './dates'
import { isAchieved } from './achievement'

const round2 = (n) => Math.round(n * 100) / 100

/** Friendly rounding step for a target. */
export function stepFor(target) {
  if (target < 10) return 0.5
  if (target < 20) return 1
  if (target <= 100) return 5
  return 10
}

/** ~+15%, rounded up to the step, clamped to [target + step, target * 1.25] — the minimum wins. */
export function suggestUp(target) {
  const s = stepFor(target)
  const up = Math.ceil(round2((target * 1.15) / s)) * s
  const max = Math.floor(round2((target * 1.25) / s)) * s
  const min = target + s
  return round2(Math.max(min, Math.min(up, max)))
}

/** ~-15%, rounded down to the step, at most target - step; null below 0.5. */
export function suggestDown(target) {
  const s = stepFor(target)
  const down = Math.min(Math.floor(round2((target * 0.85) / s)) * s, target - s)
  return down < 0.5 ? null : round2(down)
}

const WINDOW = 7

/**
 * Suggestion from completed (past) days only.
 * @param {import('./achievement').Action} action
 * @param {Map<string, import('./achievement').Log>} logsByDate
 * @param {{today: string, lastTargetChangeOn: string|null, lastDismissedOn: string|null, hasPending: boolean}} ctx
 * @returns {{kind: 'up'|'down', from: number, to: number}|null}
 */
export function evaluateSuggestion(action, logsByDate, ctx) {
  const { today, lastTargetChangeOn, lastDismissedOn, hasPending } = ctx
  if (action.type !== 'numeric' || action.removedOn || hasPending) return null
  if (daysBetween(action.createdOn, today) < WINDOW) return null
  const cutoff = addDays(today, -WINDOW)
  if (lastTargetChangeOn && lastTargetChangeOn > cutoff) return null
  if (lastDismissedOn && lastDismissedOn > cutoff) return null

  const from = Number(action.currentTarget)
  const past = Array.from({ length: WINDOW }, (_, i) => addDays(today, -(i + 1))) // yesterday first
  const hits = past.map((d) => isAchieved(action, logsByDate.get(d), d))

  if (hits.filter(Boolean).length >= 5) return { kind: 'up', from, to: suggestUp(from) }
  if (!hits[0] && !hits[1] && !hits[2]) {
    const to = suggestDown(from)
    return to == null ? null : { kind: 'down', from, to }
  }
  return null
}
