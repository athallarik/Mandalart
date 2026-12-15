import { expect, test } from 'vitest'
import { fetchAllPages } from './pages'

test('fetchAllPages keeps asking until a short page comes back', async () => {
  const rows = Array.from({ length: 2500 }, (_, i) => i)
  const calls = []
  const out = await fetchAllPages(async (from, to) => { calls.push([from, to]); return rows.slice(from, to + 1) }, 1000)
  expect(out).toHaveLength(2500)
  expect(calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]])
})
test('fetchAllPages stops after one call when everything fits', async () => {
  let n = 0
  const out = await fetchAllPages(async () => { n++; return [1, 2] }, 1000)
  expect(out).toEqual([1, 2])
  expect(n).toBe(1)
})
