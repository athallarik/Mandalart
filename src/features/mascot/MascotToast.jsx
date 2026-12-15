import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { Tunas } from './Tunas'

const CONFETTI = ['var(--kon)', 'var(--done)', 'var(--sun)', 'var(--level-3)']

/** Tunas' speech card, bottom-right above the phone tab bar. Pauses while hovered or focused. */
export function MascotToast({ moment, calm, onDismiss }) {
  const [paused, setPaused] = useState(false)
  const left = useRef(0)
  const started = useRef(0)

  useEffect(() => {
    if (!moment) return
    left.current = moment.duration
  }, [moment])

  useEffect(() => {
    if (!moment || paused) return
    started.current = Date.now()
    const t = setTimeout(onDismiss, left.current)
    return () => { clearTimeout(t); left.current -= Date.now() - started.current }
  }, [moment, paused, onDismiss])

  const big = moment && moment.rank >= 4
  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-end md:inset-x-auto md:bottom-6 md:right-6">
      <AnimatePresence>
        {moment && (
          <motion.div
            key={moment.id}
            role="status"
            aria-live="polite"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            initial={calm ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: calm ? 0 : 8, transition: { duration: 0.16 } }}
            transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: 'bottom right' }}
            className={`pointer-events-auto relative flex w-full max-w-[24rem] items-end gap-3.5 overflow-visible rounded-2xl border border-rule bg-surface p-4 shadow-[var(--shadow-float)] ${calm ? 'tunas-still' : ''}`}
          >
            {moment.confetti && !calm && (
              <div className="pointer-events-none absolute inset-x-4 -top-24 h-24 overflow-visible" aria-hidden>
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="confetti" style={{ left: `${4 + i * 8}%`, top: 0, background: CONFETTI[i % 4], animationDelay: `${(i * 0.17) % 1.2}s` }} />
                ))}
              </div>
            )}
            <Tunas size={big ? 88 : 64} leaves={moment.vars?.leaves ?? 2} face={moment.face} flower={moment.kind === 'target-up' || moment.vars?.flower}
              motion={calm ? null : moment.motion} className="-mb-1 shrink-0" />
            <div className="min-w-0 flex-1 pb-0.5">
              <p className="label text-done">{moment.label}</p>
              <p className={`mt-1 font-bold leading-snug ${big ? 'text-[1.0625rem]' : 'text-[0.9375rem]'}`}>{moment.text}</p>
              {big && (
                <button type="button" onClick={onDismiss}
                  className="pressable mt-3 inline-flex h-9 items-center rounded-[var(--radius-control)] bg-kon px-3.5 text-[0.8125rem] font-bold text-on-kon transition-[background-color,transform] duration-150 hover:bg-kon-hover">
                  Makasih, Tunas
                </button>
              )}
            </div>
            <button type="button" onClick={onDismiss} aria-label="Tutup"
              className="pressable absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-[var(--radius-control)] text-muted hover:bg-sunk hover:text-ink">
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
