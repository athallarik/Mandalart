import { describe, expect, test } from 'vitest'
import { addDays, daysInRange, todayInTz } from './dates'

describe('todayInTz', () => {
  test('23:50 WIB is still the same day', () => {
    expect(todayInTz('Asia/Jakarta', new Date('2026-12-14T16:50:00Z'))).toBe('2026-12-14')
  })
  test('00:10 WIB rolls to the next day even though UTC is still the 14th', () => {
    expect(todayInTz('Asia/Jakarta', new Date('2026-12-14T17:10:00Z'))).toBe('2026-12-15')
  })
})

describe('addDays / daysInRange', () => {
  test('addDays crosses month and year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })
  test('daysInRange is inclusive and ascending', () => {
    expect(daysInRange('2026-12-12', '2026-12-14')).toEqual(['2026-12-12', '2026-12-13', '2026-12-14'])
  })
  test('daysInRange is empty when from > to', () => {
    expect(daysInRange('2026-12-15', '2026-12-14')).toEqual([])
  })
})
