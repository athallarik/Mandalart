import { RING } from './layout'
import { ActionCell, AspectCell, EmptyActionCell, EmptyAspectCell, GoalCell } from './cells'

/**
 * Full 9x9 grid (desktop/tablet). Handlers: onAction(cell), onAspect(aspect), onAddAction(aspect, slot), onAddAspect(slot).
 */
export function MandalartGrid({ model, onAction, onAspect, onAddAction, onAddAspect, readOnly }) {
  return (
    <div className="grid grid-cols-3 gap-2 md:gap-3" role="group" aria-label="Grid Mandalart">
      {RING.map((slot, block) =>
        slot === -1 ? (
          <CoreBlock key="core" model={model} onAspect={onAspect} onAddAspect={onAddAspect} readOnly={readOnly} />
        ) : (
          <AspectBlock key={slot} aspect={model.aspects[slot]} onAction={onAction} onAspect={onAspect}
            onAddAction={onAddAction} onAddAspect={onAddAspect} readOnly={readOnly} block={block} />
        ),
      )}
    </div>
  )
}

function Block({ children, label }) {
  return <div className="grid grid-cols-3 gap-1 rounded-[10px] bg-surface p-1 shadow-[0_0_0_1px_var(--rule)] md:gap-1.5 md:p-1.5" role="group" aria-label={label}>{children}</div>
}

function CoreBlock({ model, onAspect, onAddAspect, readOnly }) {
  return (
    <Block label="Tujuan dan aspek">
      {RING.map((slot) => {
        if (slot === -1) return <GoalCell key="g" title={model.goal.title} level={model.goal.level} />
        const a = model.aspects[slot]
        if (!a.title) return readOnly ? <div key={slot} /> : <EmptyAspectCell key={slot} onClick={() => onAddAspect(slot)} />
        return <AspectCell key={slot} title={a.title} pct={a.pct} level={a.level} onClick={() => onAspect(a)} />
      })}
    </Block>
  )
}

function AspectBlock({ aspect, onAction, onAspect, onAddAction, onAddAspect, readOnly }) {
  if (!aspect.title) {
    return (
      <Block label={`Aspek ${aspect.slot + 1} kosong`}>
        {RING.map((s) => (s === -1
          ? (readOnly ? <div key="c" /> : <EmptyAspectCell key="c" onClick={() => onAddAspect(aspect.slot)} />)
          : <div key={s} className="aspect-square rounded-[var(--radius-cell)] bg-[var(--level-0)] opacity-50" aria-hidden />))}
      </Block>
    )
  }
  return (
    <Block label={`Aspek ${aspect.title}`}>
      {RING.map((s) => {
        if (s === -1) return <AspectCell key="c" title={aspect.title} pct={aspect.pct} level={aspect.level} onClick={() => onAspect(aspect)} />
        const cell = aspect.actions[s]
        if (!cell.action) return readOnly ? <div key={s} className="aspect-square rounded-[var(--radius-cell)] bg-[var(--level-0)]" /> : <EmptyActionCell key={s} onClick={() => onAddAction(aspect, s)} />
        return <ActionCell key={s} cell={cell} onClick={() => onAction(cell)} />
      })}
    </Block>
  )
}
