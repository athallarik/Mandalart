import { expect, test } from 'vitest'
import { targetOn } from './targets'

const history = [
  { target: 12, effectiveFrom: '2026-12-15' },
  { target: 10, effectiveFrom: '2026-12-01' },
]

test('uses the target in effect on that date', () => {
  expect(targetOn(history, '2026-12-14')).toBe(10)
})
test('a target accepted today only applies from its effective date', () => {
  expect(targetOn(history, '2026-12-15')).toBe(12)
})
test('null before any target exists', () => {
  expect(targetOn(history, '2026-11-30')).toBeNull()
})
