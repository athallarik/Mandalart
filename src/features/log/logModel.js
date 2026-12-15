import { addDays } from '@/domain/dates'
import { isAchieved } from '@/domain/achievement'

export const EDIT_WINDOW = 7

/** Today plus the previous 6 days, newest first, never before the period start. */
export const editableDates = (today, periodStart = null) => Array.from({ length: EDIT_WINDOW }, (_, i) => addDays(today, -i))
  .filter((d) => !periodStart || d >= periodStart)

export const isEditable = (date, today, periodStart = null) => date <= today
  && date >= addDays(today, -(EDIT_WINDOW - 1))
  && (!periodStart || date >= periodStart)

/** Aspects with the actions to log on `date`. */
export function rowsForDate(tree, date) {
  return tree.aspects
    .filter((a) => a.title)
    .map((a) => ({
      id: a.id,
      slot: a.position,
      title: a.title,
      actions: a.actions.filter((x) => x
        && x.createdOn <= date
        && !(x.type === 'milestone' && x.completedOn && x.completedOn < date)),
    }))
    .filter((a) => a.actions.length)
}

export function dailyTally(tree, logsByAction, date) {
  let achieved = 0
  let total = 0
  for (const g of rowsForDate(tree, date)) {
    for (const a of g.actions) {
      total++
      if (isAchieved(a, logsByAction.get(a.id)?.get(date), date)) achieved++
    }
  }
  return { achieved, total }
}
