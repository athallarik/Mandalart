import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { daysBetween } from '@/domain/dates'
import { useActiveMandalart, useArchivedMandalarts } from '@/data/hooks'
import { formatDate, formatShortDate } from '@/shared/lib/format'
import { Page } from '@/shared/ui/Page'
import { Skeleton } from '@/shared/ui/Skeleton'

const pad = (n) => String(n).padStart(2, '0')

export default function ArchiveListPage() {
  const { data, isLoading } = useArchivedMandalarts()
  const active = useActiveMandalart()
  const count = data?.length ?? 0

  return (
    <Page title="Arsip" subtitle="Periode sebelumnya" width="max-w-[70rem]">
      {isLoading ? <Skeleton className="h-48" /> : !count ? (
        <div className="card p-6 md:p-8">
          <p className="numeral text-[4rem] text-rule-strong">00</p>
          <p className="mt-3 text-[1.375rem] font-bold">Belum ada arsip</p>
          <p className="mt-2 max-w-md text-muted">Saat periode Mandalart-mu selesai, ringkasannya tersimpan di sini supaya kamu bisa membandingkan dirimu yang dulu dan sekarang.</p>
        </div>
      ) : (
        <ol className="grid gap-5 md:grid-cols-2">
          {data.map((m, i) => (
            <li key={m.id}>
              <Link to={`/arsip/${m.id}`} className="card group block overflow-hidden transition-[transform,box-shadow] duration-200 ease-[var(--ease-out)] [@media(hover:hover)]:hover:-translate-y-0.5">
                <div className="sheet-head">
                  <span>Periode {pad(count - i)}</span>
                  <span className="opacity-75">{formatShortDate(m.periodStart)} – {formatDate(m.periodEnd)}</span>
                </div>
                <div className="flex items-end gap-4 p-5">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[1.375rem] font-bold leading-tight tracking-[-0.01em] text-balance">{m.goal}</h2>
                    <p className="mt-4 flex items-baseline gap-1.5">
                      <span className="numeral text-[2.25rem]">{daysBetween(m.periodStart, m.periodEnd) + 1}</span>
                      <span className="label text-muted">hari</span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-kon">
                    Lihat ringkasan
                    <ArrowRight className="size-4 transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}

      {active.data && (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[var(--radius-panel)] border-[1.5px] border-dashed border-rule-strong p-5">
          <span className="numeral text-[2.5rem] text-rule-strong">{pad(count + 1)}</span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Periode sekarang</p>
            <p className="text-sm text-muted">{active.data.goal} · masuk arsip pada {formatDate(active.data.periodEnd)}</p>
          </div>
          <Link to="/grid" className="font-bold text-kon hover:text-ink">Buka grid</Link>
        </div>
      )}
    </Page>
  )
}
