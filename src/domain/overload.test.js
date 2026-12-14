import { describe, expect, test } from 'vitest'
import { addDays } from './dates'
import { evaluateSuggestion, stepFor, suggestDown, suggestUp } from './overload'

describe('stepFor', () => {
  test.each([[2, 0.5], [9.5, 0.5], [10, 1], [19, 1], [20, 5], [100, 5], [101, 10]])('stepFor(%s)=%s', (t, s) => {
    expect(stepFor(t)).toBe(s)
  })
})

describe('suggestUp', () => {
  test.each([[2, 2.5], [10, 12], [12, 14], [20, 25], [100, 115], [150, 180], [0.5, 1]])('%s -> %s', (t, n) => {
    expect(suggestUp(t)).toBe(n)
  })
})

describe('suggestDown', () => {
  test.each([[10, 8], [20, 15], [1, 0.5]])('%s -> %s', (t, n) => {
    expect(suggestDown(t)).toBe(n)
  })
  test('no suggestion when it would drop below the smallest step', () => {
    expect(suggestDown(0.5)).toBeNull()
  })
})

describe('evaluateSuggestion', () => {
  const today = '2026-12-14'
  const action = (over = {}) => ({
    id: 'a', type: 'numeric', currentTarget: 10, createdOn: '2026-12-01', completedOn: null, removedOn: null,
    targetHistory: [{ target: 10, effectiveFrom: '2026-12-01' }], ...over,
  })
  // past 7 days = 12-07 .. 12-13
  const logs = (values) => new Map(
    values.map((v, i) => [addDays('2026-12-07', i), { actionId: 'a', date: addDays('2026-12-07', i), value: v, done: null }])
      .filter(([, l]) => l.value != null),
  )
  const ctx = (over = {}) => ({ today, lastTargetChangeOn: '2026-12-01', lastDismissedOn: null, hasPending: false, ...over })

  test('5 of the last 7 past days achieved suggests going up', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 0, 10, 0, 10, 10]), ctx())).toEqual({ kind: 'up', from: 10, to: 12 })
  })
  test('4 of 7 does not', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 0, 10, 0, 0, 10]), ctx())).toBeNull()
  })
  test('3 missed past days in a row (incl. no log) suggests going down', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 10, 10, null, 3, null]), ctx())).toEqual({ kind: 'down', from: 10, to: 8 })
  })
  test('only 2 missed days does not', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 10, 0, 10, null, null]), ctx())).toBeNull()
  })
  test('today being unlogged never counts as a miss', () => {
    const l = logs([10, 0, 10, 10, 10, null, null])
    expect(evaluateSuggestion(action(), l, ctx())).toBeNull()
  })
  test('today achieved does not count toward going up', () => {
    const l = logs([10, 10, 0, 10, 0, 0, 10])
    l.set(today, { actionId: 'a', date: today, value: 50, done: null })
    expect(evaluateSuggestion(action(), l, ctx())).toBeNull()
  })
  test('action younger than 7 days gets nothing', () => {
    expect(evaluateSuggestion(action({ createdOn: '2026-12-08' }), logs([10, 10, 10, 10, 10, 10, 10]), ctx())).toBeNull()
  })
  test('a target change in the last 7 days blocks suggestions', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 10, 10, 10, 10, 10]), ctx({ lastTargetChangeOn: '2026-12-10' }))).toBeNull()
  })
  test('a dismissal 3 days ago blocks suggestions', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 10, 10, 10, 10, 10]), ctx({ lastDismissedOn: '2026-12-11' }))).toBeNull()
  })
  test('a pending suggestion blocks new ones', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 10, 10, 10, 10, 10]), ctx({ hasPending: true }))).toBeNull()
  })
  test('non-numeric actions never get suggestions', () => {
    expect(evaluateSuggestion(action({ type: 'boolean' }), logs([]), ctx())).toBeNull()
  })
  test('up and down cannot both qualify: 5 hits in 7 leave at most 2 misses', () => {
    expect(evaluateSuggestion(action(), logs([10, 10, 10, 10, 10, 0, 0]), ctx())).toEqual({ kind: 'up', from: 10, to: 12 })
  })
})
