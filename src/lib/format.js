const utc = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const long = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const short = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const num = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

export const formatDate = (iso) => long.format(utc(iso))
export const formatShortDate = (iso) => short.format(utc(iso))
export const formatWeekday = (iso) => weekday.format(utc(iso))
export const formatNumber = (n) => (n == null ? '—' : num.format(n))
