import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { RING } from './layout'
import { ActionCell, AspectCell, EmptyActionCell, EmptyAspectCell, GoalCell } from './cells'

const spring = { type: 'spring', duration: 0.38, bounce: 0.12 }

/**
 * Phone view: 3x3 core (goal + aspects); tapping an aspect zooms into its 3x3.
 * Swipe or use the arrows to move between aspects.
 */
export function MobileGrid({ model, zoomed, setZoomed, onAction, onAddAction, onAddAspect, readOnly }) {
  const reduce = useReducedMotion()
  const filled = model.aspects.filter((a) => a.title).map((a) => a.slot)
  const idx = filled.indexOf(zoomed)
  const go = (d) => {
    const n = filled[(idx + d + filled.length) % filled.length]
    if (n != null) setZoomed(n)
  }

  if (zoomed == null) {
    return (
      <motion.div key="core" className="grid grid-cols-3 gap-2" role="group" aria-label="Tujuan dan aspek"
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
        {RING.map((slot, k) => {
          if (slot === -1) return <GoalCell key="g" title={model.goal.title} compact i={k} />
          const a = model.aspects[slot]
          if (!a.title) return readOnly ? <div key={slot} /> : <EmptyAspectCell key={slot} i={k} onClick={() => onAddAspect(slot)} />
          return (
            <motion.div key={slot} layoutId={reduce ? undefined : `aspect-${slot}`} transition={spring}>
              <AspectCell title={a.title} pct={a.pct} hue={slot} count={a.actions.filter((c) => c.action).length} size="lg" i={k} onClick={() => setZoomed(slot)} />
            </motion.div>
          )
        })}
      </motion.div>
    )
  }

  const aspect = model.aspects[zoomed]
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <button type="button" onClick={() => setZoomed(null)} className="pressable inline-flex h-10 items-center gap-1 rounded-[var(--radius-control)] pr-3 text-[0.9375rem] font-medium">
          <ChevronLeft className="size-5" aria-hidden />Semua aspek
        </button>
        <span data-hue={zoomed} className="ml-1 flex min-w-0 items-center gap-2 truncate text-sm text-muted" aria-hidden>
          <span className="dye-dot size-2.5 shrink-0 rounded-full" />{idx + 1}/{filled.length}
        </span>
        {filled.length > 1 && (
          <div className="ml-auto flex">
            <button type="button" onClick={() => go(-1)} aria-label="Aspek sebelumnya" className="pressable grid size-10 place-items-center rounded-full text-muted hover:bg-sunk"><ChevronLeft className="size-5" aria-hidden /></button>
            <button type="button" onClick={() => go(1)} aria-label="Aspek berikutnya" className="pressable grid size-10 place-items-center rounded-full text-muted hover:bg-sunk"><ChevronRight className="size-5" aria-hidden /></button>
          </div>
        )}
      </div>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={zoomed}
          className="grid touch-pan-y grid-cols-3 gap-2"
          role="group"
          aria-label={`Aspek ${aspect.title}`}
          drag={filled.length > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60 || info.velocity.x < -400) go(1)
            else if (info.offset.x > 60 || info.velocity.x > 400) go(-1)
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          {RING.map((s, k) => {
            if (s === -1) {
              return (
                <motion.div key="c" layoutId={reduce ? undefined : `aspect-${zoomed}`} transition={spring}>
                  <AspectCell title={aspect.title} pct={aspect.pct} hue={zoomed} size="lg" selected />
                </motion.div>
              )
            }
            const cell = aspect.actions[s]
            if (!cell.action) return readOnly ? <div key={s} className="aspect-square rounded-[var(--radius-cell)] bg-[var(--cell-empty)]" /> : <EmptyActionCell key={s} hue={zoomed} i={k} onClick={() => onAddAction(aspect, s)} />
            return <ActionCell key={s} cell={cell} hue={zoomed} size="lg" i={k} onClick={() => onAction(cell)} />
          })}
        </motion.div>
      </AnimatePresence>
      {filled.length > 1 && <p className="mt-3 text-center text-sm text-muted">Geser ke samping untuk pindah aspek</p>}
    </div>
  )
}
