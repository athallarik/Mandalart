import { addDays } from './dates'

/**
 * Dates with any real activity: numeric value > 0, boolean done, or a milestone completion.
 * @param {import('./achievement').Log[]} logs
 * @param {import('./achievement').Action[]} actions
 * @returns {Set<string>}
 */
export function activeDates(logs, actions) {
  const out = new Set()
  for (const l of logs) {
    if ((l.value != null && Number(l.value) > 0) || l.done === true) out.add(l.date)
  }
  for (const a of actions) {
    if (a.type === 'milestone' && a.completedOn) out.add(a.completedOn)
  }
  return out
}

/**
 * Consecutive active days ending today, or ending yesterday when today has no activity yet.
 * @param {Set<string>} active
 * @param {string} today
 */
export function streak(active, today) {
  let d = active.has(today) ? today : addDays(today, -1)
  let n = 0
  while (active.has(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

