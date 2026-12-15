/**
 * Read every row of a query that the server caps per response (Supabase: 1000 rows).
 * `fetchPage(from, to)` returns the rows in that inclusive range.
 */
export async function fetchAllPages(fetchPage, size = 1000) {
  const out = []
  for (let from = 0; ; from += size) {
    const rows = await fetchPage(from, from + size - 1)
    out.push(...rows)
    if (rows.length < size) return out
  }
}
