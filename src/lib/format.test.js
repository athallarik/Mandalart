import { expect, test } from 'vitest'
import { formatDate, formatNumber, formatShortDate } from './format'

test('formatDate is Indonesian', () => {
  expect(formatDate('2027-12-13')).toBe('13 Des 2027')
})
test('formatShortDate drops the year', () => {
  expect(formatShortDate('2026-12-14')).toBe('14 Des')
})
test('formatNumber uses a decimal comma and trims zeros', () => {
  expect(formatNumber(2.5)).toBe('2,5')
  expect(formatNumber(12)).toBe('12')
  expect(formatNumber(1500)).toBe('1.500')
})
