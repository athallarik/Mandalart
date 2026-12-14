import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence } from 'motion/react'
import { toast } from 'sonner'
import { isAchieved } from '@/domain/achievement'
import { targetOn } from '@/domain/targets'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'
import { NumberStepper } from '@/components/ui/NumberStepper'
import { CheckToggle } from '@/components/ui/CheckToggle'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Hanko } from '@/features/grid/Hanko'
import { useUpdateAction } from '@/data/hooks'

export function LogRow({ action, log, date, today, onLog, readOnly }) {
  const achieved = isAchieved(action, log, date)
  const target = action.type === 'numeric' ? targetOn(action.targetHistory, date) : null

  return (
    <li className={cn(
      'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[var(--radius-panel)] border px-4 py-3 transition-[background-color,border-color] duration-200',
      achieved ? 'border-kon/25 bg-kon-tint' : 'border-rule bg-surface',
    )}>
      <div className="flex min-w-0 flex-1 basis-48 items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            {achieved
              ? <Hanko key="h" size={22} />
              : <svg key="e" viewBox="0 0 20 20" width={22} height={22}><circle cx="10" cy="10" r="8.6" fill="none" stroke="var(--rule-strong)" strokeWidth="1.2" strokeDasharray="2.5 2.5" /></svg>}
          </AnimatePresence>
        </span>
        <div className="min-w-0">
          <Link to={`/aksi/${action.id}`} className="block font-medium leading-snug hover:underline hover:underline-offset-4">{action.title}</Link>
          {action.type === 'numeric' && (
            <p className="tabular text-sm text-muted">Target {formatNumber(target)} {action.unit}</p>
          )}
          {action.type === 'milestone' && <p className="text-sm text-muted">Sekali jadi</p>}
        </div>
      </div>
      <div className="ml-auto">
        {action.type === 'numeric' && (
          <NumberStepper label={action.title} value={log?.value ?? null} unit={action.unit} disabled={readOnly}
            onChange={(value) => onLog(action.id, date, { value })} />
        )}
        {action.type === 'boolean' && (
          <CheckToggle label={action.title} checked={log?.done === true} disabled={readOnly}
            onChange={(done) => onLog(action.id, date, { done })} />
        )}
        {action.type === 'milestone' && <MilestoneControl action={action} date={date} today={today} readOnly={readOnly} />}
      </div>
    </li>
  )
}

function MilestoneControl({ action, readOnly }) {
  const update = useUpdateAction()
  const [open, setOpen] = useState(false)
  const done = Boolean(action.completedOn)

  async function set(completed) {
    try {
      await update.mutateAsync({ id: action.id, patch: { completed } })
      setOpen(false)
      if (completed) toast.success(`“${action.title}” selesai`, { action: { label: 'Batalkan', onClick: () => set(false) } })
    } catch {
      toast.error('Gagal menyimpan. Coba lagi.')
    }
  }

  if (done) return <Button variant="ghost" size="sm" disabled={readOnly} onClick={() => set(false)}>Batalkan selesai</Button>
  return (
    <>
      <Button variant="secondary" size="sm" disabled={readOnly} onClick={() => setOpen(true)}>Tandai selesai</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Tandai selesai?" description={`“${action.title}” akan dihitung tercapai dan hilang dari daftar harian.`}
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Belum</Button><Button loading={update.isPending} onClick={() => set(true)}>Ya, selesai</Button></>}>
        <p className="text-sm text-muted">Kalau keliru, kamu bisa membatalkannya dari halaman aksi.</p>
      </Dialog>
    </>
  )
}
