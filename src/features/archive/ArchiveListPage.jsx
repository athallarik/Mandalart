import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { useArchivedMandalarts } from '@/data/hooks'
import { formatDate } from '@/lib/format'
import { Page } from '@/components/Page'
import { Skeleton } from '@/components/ui/Skeleton'
import { Mark } from '@/components/Mark'

export default function ArchiveListPage() {
  const { data, isLoading } = useArchivedMandalarts()
  return (
    <Page title="Arsip" subtitle="Mandalart dari periode sebelumnya" width="max-w-2xl">
      {isLoading ? <Skeleton className="h-40" /> : !data?.length ? (
        <div className="flex flex-col items-center gap-3 rounded-[var(--radius-panel)] border border-dashed border-rule-strong px-6 py-12 text-center">
          <Mark size={32} className="opacity-60" />
          <p className="font-medium">Belum ada arsip</p>
          <p className="max-w-sm text-sm text-muted">Saat periode Mandalart-mu selesai, ringkasannya tersimpan di sini supaya kamu bisa membandingkan dirimu yang dulu dan sekarang.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {data.map((m) => (
            <li key={m.id}>
              <Link to={`/arsip/${m.id}`} className="pressable flex items-center gap-4 rounded-[var(--radius-panel)] border border-rule bg-surface px-4 py-3.5 hover:border-rule-strong">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg">{m.goal}</p>
                  <p className="text-sm text-muted">{formatDate(m.periodStart)} – {formatDate(m.periodEnd)}</p>
                </div>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}
