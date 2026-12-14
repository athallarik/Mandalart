/**
 * @typedef {{ target: number, effectiveFrom: string }} TargetEntry
 */

/**
 * Target in effect on `date`: the latest entry whose effectiveFrom <= date.
 * @param {TargetEntry[]} history
 * @param {string} date
 * @returns {number|null}
 */
export function targetOn(history, date) {
  let best = null
  for (const h of history ?? []) {
    if (h.effectiveFrom <= date && (!best || h.effectiveFrom >= best.effectiveFrom)) best = h
  }
  return best ? Number(best.target) : null
}
