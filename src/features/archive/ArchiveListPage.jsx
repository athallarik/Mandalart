import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useArchivedMandalarts } from '@/data/hooks'
import { formatDate } from '@/lib/format'
import { Page } from '@/components/Page'
import { Skeleton } from '@/components/ui/Skeleton'

export default function ArchiveListPage() {
  const { data, isLoading } = useArchivedMandalarts()
  return (
    <Page title="Arsip" subtitle="Periode sebelumnya" width="max-w-3xl">
      {isLoading ? <Skeleton className="h-40" /> : !data?.length ? (
        <div className="border-t-2 border-ink pt-6">
          <p className="numeral text-[4rem] text-rule-strong">00</p>
          <p className="display mt-4 text-[1.5rem]">Belum ada arsip</p>
          <p className="mt-2 max-w-sm text-muted">Saat periode Mandalart-mu selesai, ringkasannya tersimpan di sini supaya kamu bisa membandingkan dirimu yang dulu dan sekarang.</p>
        </div>
      ) : (
        <ol className="divide-y divide-rule border-y-2 border-ink">
          {data.map((m, i) => (
            <li key={m.id}>
              <Link to={`/arsip/${m.id}`} className="group flex items-center gap-4 py-4 transition-[color] duration-150">
                <span className="numeral w-12 shrink-0 text-[1.75rem] text-rule-strong transition-[color] duration-150 group-hover:text-shu">{String(data.length - i).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1">
                  <p className="display truncate text-[1.25rem] md:text-[1.5rem]">{m.goal}</p>
                  <p className="label mt-1.5 text-muted">{formatDate(m.periodStart)} – {formatDate(m.periodEnd)}</p>
                </div>
                <ArrowRight className="size-5 shrink-0 transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-1" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Page>
  )
}
