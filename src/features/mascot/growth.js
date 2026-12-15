import { daysBetween } from '@/domain/dates'
import { activeDates, longestStreak, streak as streakOf } from '@/domain/streak'
import { allActions } from '@/data/mappers'
import { leavesFor } from './moments'

/** How grown Tunas is for a mandalart: leaves from the best streak, a flower once any target went up. */
export function growthOf(tree, logs, today) {
  if (!tree) return { leaves: 1, flower: false, streak: 0, longest: 0, lastActiveBefore: null }
  const actions = allActions(tree)
  const active = activeDates(logs ?? [], actions)
  const longest = longestStreak(active, tree.periodStart, today)
  const flower = actions.some((a) => a.type === 'numeric' && a.targetHistory.length && Number(a.currentTarget) > a.targetHistory[0].target)
  const before = [...active].filter((d) => d < today).sort().pop() ?? null
  return { leaves: leavesFor(longest), flower, streak: streakOf(active, today), longest, lastActiveBefore: before }
}

/** Days skipped between the last active day and today (0 when yesterday was active). */
export const gapBefore = (lastActiveBefore, today) => (lastActiveBefore ? daysBetween(lastActiveBefore, today) - 1 : 0)
