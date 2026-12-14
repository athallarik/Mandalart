import { describe, expect, test } from 'vitest'
import { buildLogUpsert, toAction, toLog, toMandalartTree } from './mappers'

const TZ = 'Asia/Jakarta'
const actionRow = (over = {}) => ({
  id: 'act1', aspect_id: 'asp1', position: 2, title: 'Belajar ML', type: 'numeric', unit: 'menit',
  current_target: '12', completed_at: null, removed_at: null,
  created_at: '2026-12-13T17:30:00Z', // 00:30 WIB on the 14th
  target_history: [
    { target: '10', effective_from: '2026-12-14' },
    { target: '12', effective_from: '2026-12-20' },
  ],
  ...over,
})

describe('toAction', () => {
  test('maps timestamps to calendar dates in the profile timezone', () => {
    const a = toAction(actionRow(), TZ)
    expect(a.createdOn).toBe('2026-12-14')
    expect(a.currentTarget).toBe(12)
    expect(a.targetHistory).toEqual([
      { target: 10, effectiveFrom: '2026-12-14' },
      { target: 12, effectiveFrom: '2026-12-20' },
    ])
  })
  test('completed and removed dates also use the timezone', () => {
    const a = toAction(actionRow({ type: 'milestone', completed_at: '2026-12-15T18:00:00Z', removed_at: '2026-12-16T01:00:00Z' }), TZ)
    expect(a.completedOn).toBe('2026-12-16')
    expect(a.removedOn).toBe('2026-12-16')
  })
})

test('toLog maps numeric strings', () => {
  expect(toLog({ action_id: 'a', log_date: '2026-12-14', value: '7.5', done: null }))
    .toEqual({ actionId: 'a', date: '2026-12-14', value: 7.5, done: null })
})

describe('toMandalartTree', () => {
  const row = {
    id: 'm1', goal: 'Jadi ML engineer', period_start: '2026-12-14', period_end: '2027-12-13', status: 'active', archived_at: null,
    aspects: [
      { id: 'asp1', position: 0, title: 'Skill', actions: [actionRow(), actionRow({ id: 'act2', position: 5 })] },
      { id: 'asp2', position: 3, title: 'Kesehatan', actions: [actionRow({ id: 'act3', position: 0, removed_at: '2026-12-15T00:00:00Z' })] },
    ],
  }
  const tree = toMandalartTree(row, TZ)

  test('always has 8 aspect slots with 8 action slots each', () => {
    expect(tree.aspects).toHaveLength(8)
    tree.aspects.forEach((a) => expect(a.actions).toHaveLength(8))
  })
  test('fills the right positions and leaves the rest null', () => {
    expect(tree.aspects[0].title).toBe('Skill')
    expect(tree.aspects[0].actions[2].id).toBe('act1')
    expect(tree.aspects[0].actions[5].id).toBe('act2')
    expect(tree.aspects[0].actions[0]).toBeNull()
    expect(tree.aspects[1]).toEqual({ id: null, position: 1, title: null, actions: Array(8).fill(null), removedActions: [] })
  })
  test('removed actions leave their slot free but are kept for history', () => {
    expect(tree.aspects[3].actions[0]).toBeNull()
    expect(tree.aspects[3].removedActions.map((a) => a.id)).toEqual(['act3'])
  })
  test('carries period fields', () => {
    expect(tree).toMatchObject({ id: 'm1', goal: 'Jadi ML engineer', periodStart: '2026-12-14', periodEnd: '2027-12-13', status: 'active' })
  })
})

describe('buildLogUpsert', () => {
  test('rapid edits of the same action and day share one conflict key', () => {
    const p = [5, 8, 12].map((v) => buildLogUpsert('act1', '2026-12-14', { value: v }))
    expect(new Set(p.map((x) => x.onConflict))).toEqual(new Set(['action_id,log_date']))
    expect(p[2].row).toEqual({ action_id: 'act1', log_date: '2026-12-14', value: 12 })
  })
  test('boolean patch only sends done', () => {
    expect(buildLogUpsert('a', '2026-12-14', { done: true }).row).toEqual({ action_id: 'a', log_date: '2026-12-14', done: true })
  })
})
