import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { Hanko } from './Hanko'

const pad = (n) => String(n).padStart(2, '0')

/** Today's tally set like a poster headline: big numerals, one square per action, the daily CTA in red. */
export function TodayCard({ model, streak, today, readOnly }) {
  const segments = model.aspects.flatMap((a) => a.actions
    .filter((c) => c.action && !(c.action.type === 'milestone' && c.action.completedOn && c.action.completedOn !== today))
    .map((c) => ({ id: c.action.id, done: c.doneToday })))
  const done = segments.filter((s) => s.done).length
  const total = segments.length
  const all = total > 0 && done === total

  return (
    <section aria-label="Progres hari ini" className="border-t-2 border-ink pt-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="label text-muted">Tercapai hari ini</p>
          <p className="mt-2 flex items-baseline">
            <span className={cn('numeral text-[4rem] md:text-[4.5rem]', all && 'text-shu')}>{pad(done)}</span>
            <span className="numeral text-[1.75rem] text-muted">/{pad(total)}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="label text-muted">Beruntun</p>
          <p className="mt-2 flex items-baseline justify-end gap-1">
            <span className={cn('numeral text-[2rem]', streak > 0 && 'text-shu')}>{pad(streak)}</span>
            <span className="label text-muted">hari</span>
          </p>
        </div>
      </div>

      {total > 0 ? (
        <ol className="mt-4 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${Math.min(total, 32)}, minmax(0, 1fr))` }} aria-hidden>
          {segments.map((s, i) => (
            <li key={s.id} className="relative h-3 overflow-hidden bg-rule">
              <motion.span className={cn('absolute inset-0 origin-bottom', all ? 'bg-shu' : 'bg-ink')}
                initial={false} animate={{ scaleY: s.done ? 1 : 0 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0.1, delay: s.done ? i * 0.012 : 0 }} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-muted">Belum ada aksi. Ketuk kotak kosong di grid untuk menambah.</p>
      )}

      {all ? (
        <p className="mt-4 flex items-center gap-2.5 border-y border-rule py-3 text-sm">
          <Hanko size={16} /><span className="font-bold">Semua tercapai hari ini.</span><span className="text-muted">Besok lanjut lagi.</span>
        </p>
      ) : !readOnly && total > 0 && (
        <Link to="/catat"
          className="pressable mt-4 flex h-13 items-center justify-between bg-shu px-4 text-on-shu transition-[background-color,transform] duration-150 hover:bg-shu-hover">
          <span className="label text-[0.8125rem]">Catat hari ini</span>
          <ArrowRight className="size-5" strokeWidth={2} aria-hidden />
        </Link>
      )}
    </section>
  )
}
