import { expect, test } from 'vitest'
import { activeDates, streak } from './streak'

const set = (...d) => new Set(d.map((x) => `2026-12-${x}`))

test('counts back from today when today is active', () => {
  expect(streak(set('12', '13', '14'), '2026-12-14')).toBe(3)
})
test('today not logged yet keeps the streak from yesterday', () => {
  expect(streak(set('12', '13'), '2026-12-14')).toBe(2)
})
test('a gap of a full day breaks the streak', () => {
  expect(streak(set('11', '12'), '2026-12-14')).toBe(0)
})
test('value 0 and done false are not activity; milestone completion is', () => {
  const logs = [
    { actionId: 'a', date: '2026-12-12', value: 0, done: null },
    { actionId: 'b', date: '2026-12-12', value: null, done: false },
    { actionId: 'a', date: '2026-12-14', value: 5, done: null },
  ]
  const actions = [{ id: 'm', type: 'milestone', completedOn: '2026-12-13' }]
  expect([...activeDates(logs, actions)].sort()).toEqual(['2026-12-13', '2026-12-14'])
})

