import { Link } from 'react-router'
import { ArrowRight, Flame } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { Hanko } from './Hanko'

/** Today's progress: one segment per action in its aspect's dye; filled when reached. */
export function TodayCard({ model, streak, today, readOnly }) {
  const segments = model.aspects.flatMap((a) => a.actions
    .filter((c) => c.action && !(c.action.type === 'milestone' && c.action.completedOn && c.action.completedOn !== today))
    .map((c) => ({ id: c.action.id, hue: a.slot, done: c.doneToday })))
  const done = segments.filter((s) => s.done).length
  const total = segments.length
  const all = total > 0 && done === total

  return (
    <section aria-label="Progres hari ini" className="rounded-[18px] border border-rule bg-surface p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted">Hari ini</p>
          <p className="mt-0.5 flex items-baseline gap-1.5">
            <span className="tabular text-[2rem] font-bold leading-none">{done}</span>
            <span className="tabular text-muted">/ {total} aksi tercapai</span>
          </p>
        </div>
        <div className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium', streak > 0 ? 'bg-shu-tint text-shu' : 'bg-sunk text-muted')}>
          <Flame className="size-4" strokeWidth={2} aria-hidden />
          <span className="tabular">{streak}</span> hari
          <span className="sr-only">beruntun</span>
        </div>
      </div>

      {total > 0 ? (
        <ol className="mt-4 flex h-2.5 gap-[3px]" aria-hidden>
          {segments.map((s, i) => (
            <li key={s.id} data-hue={s.hue} className="relative flex-1 overflow-hidden rounded-full bg-rule">
              <motion.span className="dye-dot absolute inset-0 origin-left rounded-full"
                initial={false} animate={{ scaleX: s.done ? 1 : 0 }}
                transition={{ type: 'spring', duration: 0.45, bounce: 0.15, delay: s.done ? i * 0.015 : 0 }} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-muted">Belum ada aksi. Ketuk kotak kosong di grid untuk menambah.</p>
      )}

      {all ? (
        <div className="mt-4 flex items-center gap-3 rounded-[12px] bg-shu-tint px-3 py-2.5">
          <Hanko size={28} />
          <p className="text-sm"><span className="font-bold">Semua tercapai hari ini.</span> <span className="text-muted">Besok lanjut lagi.</span></p>
        </div>
      ) : !readOnly && total > 0 && (
        <Link to="/catat"
          className="pressable mt-4 flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-kon font-medium text-on-kon transition-[background-color,transform] duration-150 hover:bg-kon-hover">
          Catat sekarang <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </section>
  )
}
