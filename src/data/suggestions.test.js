import { expect, test } from 'vitest'
import { addDays } from '@/domain/dates'
import { allActions } from './mappers'
import { planSuggestions } from './suggestionPlan'

const today = '2026-12-14'
const action = (id, over = {}) => ({
  id, type: 'numeric', currentTarget: 10, createdOn: '2026-12-01', completedOn: null, removedOn: null,
  targetHistory: [{ target: 10, effectiveFrom: '2026-12-01' }], ...over,
})
const tree = (actions) => ({ aspects: [{ actions: [...actions, ...Array(8 - actions.length).fill(null)], removedActions: [] }] })
const fullWeek = (id) => new Map(Array.from({ length: 7 }, (_, i) => {
  const d = addDays(today, -(i + 1))
  return [d, { actionId: id, date: d, value: 10, done: null }]
}))

test('allActions includes active and removed actions', () => {
  const t = { aspects: [{ actions: [action('a'), null], removedActions: [action('r')] }] }
  expect(allActions(t).map((a) => a.id)).toEqual(['a', 'r'])
})

test('plans an insert for an action that qualifies', () => {
  const out = planSuggestions(tree([action('a')]), new Map([['a', fullWeek('a')]]), [], { today, tz: 'Asia/Jakarta' })
  expect(out).toEqual([{ action_id: 'a', kind: 'up', from_target: 10, to_target: 12 }])
})

test('skips actions with a pending suggestion', () => {
  const pending = [{ action_id: 'a', resolved: null, resolved_at: null }]
  expect(planSuggestions(tree([action('a')]), new Map([['a', fullWeek('a')]]), pending, { today, tz: 'Asia/Jakarta' })).toEqual([])
})

test('a dismissal 2 days ago blocks; the dismissal date uses the timezone', () => {
  const dismissed = [{ action_id: 'a', resolved: 'dismissed', resolved_at: '2026-12-11T18:00:00Z' }] // 12-12 WIB
  expect(planSuggestions(tree([action('a')]), new Map([['a', fullWeek('a')]]), dismissed, { today, tz: 'Asia/Jakarta' })).toEqual([])
})

test('a recent target change blocks', () => {
  const a = action('a', { targetHistory: [{ target: 10, effectiveFrom: '2026-12-10' }] })
  expect(planSuggestions(tree([a]), new Map([['a', fullWeek('a')]]), [], { today, tz: 'Asia/Jakarta' })).toEqual([])
})

test('no suggestions once the period is over', () => {
  const t = { ...tree([action('a')]), periodEnd: '2026-12-13' }
  expect(planSuggestions(t, new Map([['a', fullWeek('a')]]), [], { today, tz: 'Asia/Jakarta' })).toEqual([])
})
