import { TrendingDown, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { addDays } from '@/domain/dates'
import { formatNumber } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { useResolveSuggestion, useSetTarget } from '@/data/hooks'
import { useMascot } from '@/features/mascot/mascotContext'

export function SuggestionCard({ suggestion: s, action, today }) {
  const setTarget = useSetTarget()
  const dismiss = useResolveSuggestion()
  const { celebrate } = useMascot()
  const up = s.kind === 'up'
  const to = Number(s.to_target)
  const unit = action.unit ?? ''

  async function accept() {
    try {
      await setTarget.mutateAsync({ actionId: action.id, target: to, reason: up ? 'suggest_up' : 'suggest_down', effectiveFrom: addDays(today, 1) })
      if (up) celebrate('target-up', { target: `${formatNumber(to)} ${unit}`.trim(), flower: true, leaves: 3 })
      else toast.success(`Target jadi ${formatNumber(to)} ${unit} mulai besok`)
    } catch { toast.error('Gagal mengubah target. Coba lagi.') }
  }
  async function later() {
    try { await dismiss.mutateAsync(s.id) } catch { toast.error('Gagal menyimpan. Coba lagi.') }
  }

  return (
    <section className="card flex flex-col gap-4 border-kon p-4 sm:flex-row sm:items-center md:px-5" aria-label="Saran target">
      <div className="flex flex-1 items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-kon-tint text-kon" aria-hidden>
          {up ? <TrendingUp className="size-5" strokeWidth={2.4} /> : <TrendingDown className="size-5" strokeWidth={2.4} />}
        </span>
        <div>
          <p className="font-bold">
            {up ? 'Udah konsisten nih. Naikin target ke ' : 'Biar kebiasaannya nggak putus, turunin dikit ke '}
            <span className="tabular">{formatNumber(to)} {unit}</span>?
          </p>
          <p className="text-sm text-muted">Berlaku mulai besok. Sekarang {formatNumber(Number(s.from_target))} {unit}.</p>
        </div>
      </div>
      <div className="flex gap-2 self-end sm:self-auto">
        <Button variant="quiet" onClick={later} loading={dismiss.isPending}>Nanti</Button>
        <Button onClick={accept} loading={setTarget.isPending}>{up ? `Naikin ke ${formatNumber(to)}` : `Turunin ke ${formatNumber(to)}`}</Button>
      </div>
    </section>
  )
}
