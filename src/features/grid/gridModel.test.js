import { expect, test } from 'vitest'
import { buildGridModel } from './gridModel'

const today = '2026-12-14'
const opts = { today, from: '2026-12-08', to: today, pending: new Map([['b', 'up']]) }
const act = (id, over = {}) => ({
  id, type: 'boolean', currentTarget: null, createdOn: '2026-12-01', completedOn: null, removedOn: null, targetHistory: [], ...over,
})
const days = (id, list) => new Map(list.map((d) => [d, { actionId: id, date: d, value: null, done: true }]))
const emptyAspect = () => ({ id: null, title: null, actions: Array(8).fill(null), removedActions: [] })

const tree = {
  goal: 'G',
  aspects: [
    { id: 's0', title: 'Skill', removedActions: [], actions: [act('a'), act('b'), ...Array(6).fill(null)] },
    emptyAspect(),
    { id: 's2', title: 'Kosong', removedActions: [], actions: Array(8).fill(null) },
    ...Array.from({ length: 5 }, emptyAspect),
  ],
}
const logs = new Map([
  ['a', days('a', ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', today])], // 7/7
  ['b', days('b', ['2026-12-13'])], // 1/6 (today not done)
])
const m = buildGridModel(tree, logs, opts)

test('empty action slots are level 0 with no action', () => {
  expect(m.aspects[0].actions[2]).toEqual({ slot: 2, action: null, pct: null, level: 0, hasSuggestion: false, suggestionKind: null, doneToday: false })
})
test('action cells carry pct, level, today state and suggestion flag', () => {
  expect(m.aspects[0].actions[0]).toMatchObject({ pct: 1, level: 4, doneToday: true, hasSuggestion: false })
  expect(m.aspects[0].actions[1]).toMatchObject({ level: 1, doneToday: false, hasSuggestion: true, suggestionKind: 'up' })
  expect(m.aspects[0].actions[1].pct).toBeCloseTo(1 / 6)
})
test('aspect pct is the mean of its actions; empty aspect is null', () => {
  expect(m.aspects[0].pct).toBeCloseTo((1 + 1 / 6) / 2)
  expect(m.aspects[2]).toMatchObject({ title: 'Kosong', pct: null, level: 0 })
  expect(m.aspects[1]).toMatchObject({ title: null, pct: null })
})
test('goal pct is the mean of aspects that have data', () => {
  expect(m.goal.pct).toBeCloseTo((1 + 1 / 6) / 2)
  expect(m.goal.level).toBe(2)
})
test('counts today', () => {
  expect(m.today).toEqual({ done: 1, total: 2 })
})

test('an unfinished milestone is shown neutral (level 0) but still counts as 0 for the aspect', () => {
  const t = { goal: 'G', aspects: [
    { id: 'x', title: 'X', removedActions: [], actions: [act('m', { type: 'milestone' }), act('a'), ...Array(6).fill(null)] },
    ...Array.from({ length: 7 }, emptyAspect),
  ] }
  const r = buildGridModel(t, logs, opts)
  expect(r.aspects[0].actions[0]).toMatchObject({ pct: 0, level: 0 })
  expect(r.aspects[0].pct).toBeCloseTo(0.5)
})
