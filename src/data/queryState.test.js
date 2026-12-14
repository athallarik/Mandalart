import { expect, test } from 'vitest'
import { dependentLoading } from './queryState'

test('loading while the profile (which gates the query) is still pending', () => {
  expect(dependentLoading({ isPending: true }, { isLoading: false })).toBe(true)
})
test('loading while the query itself loads', () => {
  expect(dependentLoading({ isPending: false }, { isLoading: true })).toBe(true)
})
test('not loading once both settled', () => {
  expect(dependentLoading({ isPending: false }, { isLoading: false })).toBe(false)
})
