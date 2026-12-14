import { expect, test } from 'vitest'
import { isPeriodOver, periodSummary } from './summary'
import { longestStreak } from './streak'

test('isPeriodOver only after the last day', () => {
  expect(isPeriodOver({ periodEnd: '2026-12-13' }, '2026-12-14')).toBe(true)
  expect(isPeriodOver({ periodEnd: '2026-12-14' }, '2026-12-14')).toBe(false)
})

test('longestStreak finds the longest run inside a window, not just the one ending today', () => {
  const s = new Set(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06'])
  expect(longestStreak(s, '2026-12-01', '2026-12-10')).toBe(3)
  expect(longestStreak(s, '2026-12-02', '2026-12-10')).toBe(2)
})

const act = (id, over = {}) => ({ id, type: 'boolean', createdOn: '2026-12-01', completedOn: null, removedOn: null, targetHistory: [], currentTarget: null, ...over })
const done = (id, ds) => new Map(ds.map((d) => [d, { actionId: id, date: d, value: null, done: true }]))
const tree = {
  aspects: [
    { id: 'p', title: 'Pagi', actions: [act('a'), ...Array(7).fill(null)], removedActions: [] },
    { id: 'q', title: 'Malam', actions: [act('b'), act('n', { type: 'numeric', currentTarget: 15, targetHistory: [{ target: 10, effectiveFrom: '2026-12-01' }, { target: 15, effectiveFrom: '2026-12-03' }] }), ...Array(6).fill(null)], removedActions: [act('r', { removedOn: '2026-12-02' })] },
    ...Array.from({ length: 6 }, () => ({ id: null, title: null, actions: Array(8).fill(null), removedActions: [] })),
  ],
}
const logs = new Map([
  ['a', done('a', ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'])],
  ['b', done('b', ['2026-12-04'])],
  ['r', done('r', ['2026-12-01'])],
])

test('periodSummary over the whole period', () => {
  const s = periodSummary(tree, logs, { periodStart: '2026-12-01', periodEnd: '2026-12-04', archivedOn: null, today: '2026-12-20' })
  expect(s.bestAspect).toMatchObject({ title: 'Pagi', pct: 1 })
  expect(s.worstAspect.title).toBe('Malam')
  expect(s.topGrowth).toEqual([{ action: expect.objectContaining({ id: 'n' }), pct: 0.5 }])
  expect(s.daysLogged).toBe(4)
  expect(s.longestStreak).toBe(4)
})

test('an early archive ends the window on the archive day', () => {
  const s = periodSummary(tree, logs, { periodStart: '2026-12-01', periodEnd: '2026-12-31', archivedOn: '2026-12-02', today: '2026-12-20' })
  expect(s.daysLogged).toBe(2)
})
