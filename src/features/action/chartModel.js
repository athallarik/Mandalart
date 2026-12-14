import { daysInRange, maxDate } from '@/domain/dates'
import { targetOn } from '@/domain/targets'

/** One point per day: target in effect and logged value (null when not logged). */
export function buildChartSeries(action, logsByDate, from, to) {
  return daysInRange(maxDate(from, action.createdOn), to).map((date) => {
    const v = logsByDate.get(date)?.value
    return { date, target: targetOn(action.targetHistory, date), actual: v == null ? null : Number(v) }
  })
}

/** How far the target has grown since the action started. */
export function targetGrowth(action) {
  if (action.type !== 'numeric' || !action.targetHistory.length) return null
  const from = action.targetHistory[0].target
  const to = Number(action.currentTarget)
  return { from, to, pct: (to - from) / from }
}
