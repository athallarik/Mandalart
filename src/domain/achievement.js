import { daysInRange, maxDate, minDate } from './dates'
import { targetOn } from './targets'

/**
 * @typedef {Object} Action
 * @property {string} id
 * @property {string} [aspectId]
 * @property {number} [position]
 * @property {string} [title]
 * @property {'numeric'|'boolean'|'milestone'} type
 * @property {string|null} [unit]
 * @property {number|null} [currentTarget]
 * @property {import('./targets').TargetEntry[]} targetHistory
 * @property {string} createdOn
 * @property {string|null} completedOn
 * @property {string|null} removedOn
 *
 * @typedef {{ actionId: string, date: string, value: number|null, done: boolean|null }} Log
 */

/**
 * @param {Action} action
 * @param {Log|undefined} log
 * @param {string} date
 */
export function isAchieved(action, log, date) {
  if (action.type === 'milestone') return Boolean(action.completedOn && action.completedOn <= date)
  if (!log) return false
  if (action.type === 'boolean') return log.done === true
  const target = targetOn(action.targetHistory, date)
  return target != null && log.value != null && Number(log.value) >= target
}

/**
 * Share of counted days achieved in [from, to]. Today counts only once achieved.
 * @param {Action} action
 * @param {Map<string, Log>} logsByDate
 * @param {{from: string, to: string, today: string}} opts
 * @returns {number|null}
 */
export function consistency(action, logsByDate, { from, to, today }) {
  if (action.type === 'milestone') return action.completedOn ? 1 : 0
  const start = maxDate(from, action.createdOn)
  const end = minDate(minDate(to, action.removedOn ?? to), today)
  let counted = 0
  let hit = 0
  for (const d of daysInRange(start, end)) {
    const ok = isAchieved(action, logsByDate.get(d), d)
    if (d === today && !ok) continue
    counted++
    if (ok) hit++
  }
  return counted === 0 ? null : hit / counted
}

/** Mean of non-null values, or null. @param {(number|null)[]} values */
export function aggregate(values) {
  const v = values.filter((x) => x != null)
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

/** @param {number|null} pct @returns {0|1|2|3|4} */
export function colorLevel(pct) {
  if (pct == null) return 0
  if (pct < 0.4) return 1
  if (pct < 0.7) return 2
  if (pct < 0.9) return 3
  return 4
}
