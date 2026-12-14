import { expect, test } from 'vitest'
import { buildChartSeries, targetGrowth } from './chartModel'

const action = {
  id: 'a', type: 'numeric', currentTarget: 12, createdOn: '2026-12-01', completedOn: null, removedOn: null,
  targetHistory: [{ target: 10, effectiveFrom: '2026-12-01' }, { target: 12, effectiveFrom: '2026-12-03' }],
}

test('series steps the target on its effective date and leaves gaps for missing logs', () => {
  const logs = new Map([
    ['2026-12-01', { date: '2026-12-01', value: 10 }],
    ['2026-12-04', { date: '2026-12-04', value: 13 }],
  ])
  expect(buildChartSeries(action, logs, '2026-12-01', '2026-12-05')).toEqual([
    { date: '2026-12-01', target: 10, actual: 10 },
    { date: '2026-12-02', target: 10, actual: null },
    { date: '2026-12-03', target: 12, actual: null },
    { date: '2026-12-04', target: 12, actual: 13 },
    { date: '2026-12-05', target: 12, actual: null },
  ])
})

test('series starts no earlier than the action was created', () => {
  expect(buildChartSeries(action, new Map(), '2026-11-29', '2026-12-01').map((p) => p.date)).toEqual(['2026-12-01'])
})

test('targetGrowth from the first target to the current one', () => {
  expect(targetGrowth({ ...action, currentTarget: 15 })).toEqual({ from: 10, to: 15, pct: 0.5 })
})

test('targetGrowth is null for non-numeric actions', () => {
  expect(targetGrowth({ ...action, type: 'boolean', targetHistory: [] })).toBeNull()
})
