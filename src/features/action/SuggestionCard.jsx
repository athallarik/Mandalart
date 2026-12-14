import { TrendingDown, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { addDays } from '@/domain/dates'
import { formatNumber } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import { useResolveSuggestion, useSetTarget } from '@/data/hooks'

export function SuggestionCard({ suggestion: s, action, today }) {
  const setTarget = useSetTarget()
  const dismiss = useResolveSuggestion()
  const up = s.kind === 'up'
  const to = Number(s.to_target)
  const unit = action.unit ?? ''

  async function accept() {
    try {
      await setTarget.mutateAsync({ actionId: action.id, target: to, reason: up ? 'suggest_up' : 'suggest_down', effectiveFrom: addDays(today, 1) })
      toast.success(`Target jadi ${formatNumber(to)} ${unit} mulai besok`)
    } catch { toast.error('Gagal mengubah target. Coba lagi.') }
  }
  async function later() {
    try { await dismiss.mutateAsync(s.id) } catch { toast.error('Gagal menyimpan. Coba lagi.') }
  }

  return (
    <section className="flex flex-col gap-3 rounded-[var(--radius-panel)] border border-kon/30 bg-kon-tint p-4 sm:flex-row sm:items-center" aria-label="Saran target">
      <div className="flex flex-1 gap-3">
        {up ? <TrendingUp className="mt-0.5 size-5 shrink-0 text-kon" strokeWidth={1.75} aria-hidden /> : <TrendingDown className="mt-0.5 size-5 shrink-0 text-kon" strokeWidth={1.75} aria-hidden />}
        <p className="text-[0.9375rem]">
          {up ? 'Udah konsisten nih. Naikin target ke ' : 'Biar kebiasaannya nggak putus, turunin dikit ke '}
          <span className="tabular font-bold">{formatNumber(to)} {unit}</span>?
          <span className="block text-sm text-muted">Berlaku mulai besok. Sekarang {formatNumber(Number(s.from_target))} {unit}.</span>
        </p>
      </div>
      <div className="flex gap-2 self-end sm:self-auto">
        <Button variant="ghost" onClick={later} loading={dismiss.isPending}>Nanti</Button>
        <Button onClick={accept} loading={setTarget.isPending}>{up ? 'Naikin' : 'Turunin'}</Button>
      </div>
    </section>
  )
}
