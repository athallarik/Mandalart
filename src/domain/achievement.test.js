import { describe, expect, test } from 'vitest'
import { aggregate, colorLevel, consistency, isAchieved } from './achievement'

const numeric = (over = {}) => ({
  id: 'a1', type: 'numeric', currentTarget: 12, createdOn: '2026-12-01',
  completedOn: null, removedOn: null,
  targetHistory: [{ target: 12, effectiveFrom: '2026-12-01' }], ...over,
})
const log = (date, value, done = null) => ({ actionId: 'a1', date, value, done })
const byDate = (logs) => new Map(logs.map((l) => [l.date, l]))

describe('isAchieved', () => {
  test('numeric: value equal to target is achieved', () => {
    expect(isAchieved(numeric(), log('2026-12-14', 12), '2026-12-14')).toBe(true)
  })
  test('numeric: below target is not achieved', () => {
    expect(isAchieved(numeric(), log('2026-12-14', 11), '2026-12-14')).toBe(false)
  })
  test('no log is not achieved', () => {
    expect(isAchieved(numeric(), undefined, '2026-12-14')).toBe(false)
  })
  test('boolean: done true is achieved', () => {
    expect(isAchieved(numeric({ type: 'boolean', targetHistory: [] }), log('2026-12-14', null, true), '2026-12-14')).toBe(true)
  })
})

describe('consistency', () => {
  const opts = { from: '2026-12-08', to: '2026-12-14', today: '2026-12-14' }
  const fivePast = ['08', '09', '10', '11', '12'].map((d) => log(`2026-12-${d}`, 12))

  test('today not logged is left out of the denominator', () => {
    expect(consistency(numeric(), byDate(fivePast), opts)).toBeCloseTo(5 / 6)
  })
  test('today achieved counts', () => {
    expect(consistency(numeric(), byDate([...fivePast, log('2026-12-14', 15)]), opts)).toBeCloseTo(6 / 7)
  })
  test('today logged below target is still left out', () => {
    expect(consistency(numeric(), byDate([...fivePast, log('2026-12-14', 3)]), opts)).toBeCloseTo(5 / 6)
  })
  test('days before the action existed are not counted', () => {
    const a = numeric({ createdOn: '2026-12-12' })
    expect(consistency(a, byDate([log('2026-12-12', 12), log('2026-12-13', 12)]), opts)).toBe(1)
  })
  test('action created after the window gives null', () => {
    expect(consistency(numeric({ createdOn: '2026-12-20' }), byDate([]), opts)).toBeNull()
  })
  test('days after removal are not counted', () => {
    const a = numeric({ removedOn: '2026-12-10' })
    expect(consistency(a, byDate([log('2026-12-08', 12)]), opts)).toBeCloseTo(1 / 3)
  })
  test('milestone done is 1, not done is 0', () => {
    expect(consistency(numeric({ type: 'milestone', completedOn: '2026-12-10' }), byDate([]), opts)).toBe(1)
    expect(consistency(numeric({ type: 'milestone' }), byDate([]), opts)).toBe(0)
  })
})

describe('aggregate / colorLevel', () => {
  test('aggregate averages non-null values', () => {
    expect(aggregate([0.5, null, 1])).toBe(0.75)
    expect(aggregate([null])).toBeNull()
  })
  test.each([
    [null, 0], [0, 1], [0.39, 1], [0.4, 2], [0.69, 2], [0.7, 3], [0.89, 3], [0.9, 4], [1, 4],
  ])('colorLevel(%s) = %s', (pct, level) => {
    expect(colorLevel(pct)).toBe(level)
  })
})
