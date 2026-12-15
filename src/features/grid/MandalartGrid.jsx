import { Plus } from 'lucide-react'
import { ActionCell, AspectCell, EmptyActionCell, EmptyAspectCell, GoalCell } from './cells'
import { RING, blockClass } from './layout'

/**
 * Full 9x9 grid (tablet/desktop). Handlers: onAction(cell), onAspect(aspect), onAddAction(aspect, slot), onAddAspect(slot).
 */
export function MandalartGrid({ model, onAction, onAspect, onAddAction, onAddAspect, readOnly }) {
  return (
    <div className="grid grid-cols-3 gap-2 lg:gap-2.5" role="group" aria-label="Grid Mandalart">
      {RING.map((slot, block) =>
        slot === -1
          ? <CoreBlock key="core" model={model} onAspect={onAspect} onAddAspect={onAddAspect} readOnly={readOnly} block={block} />
          : <AspectBlock key={slot} aspect={model.aspects[slot]} onAction={onAction} onAspect={onAspect}
              onAddAction={onAddAction} onAddAspect={onAddAspect} readOnly={readOnly} block={block} />,
      )}
    </div>
  )
}

function Block({ children, label, empty, core }) {
  return (
    <div role="group" aria-label={label}
      className={empty
        ? 'grid aspect-square place-items-center rounded-[var(--radius-panel)] border-[1.5px] border-dashed border-rule-strong'
        : blockClass(core ? 'core' : 'aspect')}>
      {children}
    </div>
  )
}

function CoreBlock({ model, onAspect, onAddAspect, readOnly, block }) {
  return (
    <Block label="Tujuan dan aspek" core>
      {RING.map((slot, k) => {
        const i = block * 9 + k
        if (slot === -1) return <GoalCell key="g" title={model.goal.title} i={i} />
        const a = model.aspects[slot]
        if (!a.title) return readOnly ? <div key={slot} className="aspect-square rounded-[var(--radius-cell)] bg-[var(--cell-empty)]" /> : <EmptyAspectCell key={slot} i={i} onClick={() => onAddAspect(slot)} />
        return <AspectCell key={slot} title={a.title} pct={a.pct} hue={slot} i={i} onClick={() => onAspect(a)} />
      })}
    </Block>
  )
}

function AspectBlock({ aspect, onAction, onAspect, onAddAction, onAddAspect, readOnly, block }) {
  if (!aspect.title) {
    return (
      <Block label={`Aspek ${aspect.slot + 1} kosong`} empty>
        {!readOnly && (
          <button type="button" onClick={() => onAddAspect(aspect.slot)}
            className="pressable flex flex-col items-center gap-2 px-4 py-3 text-muted transition-[color] duration-150 hover:text-ink">
            <span className="numeral text-[2.75rem] text-rule-strong">{String(aspect.slot + 1).padStart(2, '0')}</span>
            <span className="flex items-center gap-1 text-sm font-semibold"><Plus className="size-3.5" aria-hidden />Tambah aspek</span>
          </button>
        )}
      </Block>
    )
  }
  return (
    <Block label={`Aspek ${aspect.title}`}>
      {RING.map((s, k) => {
        const i = block * 9 + k
        if (s === -1) return <AspectCell key="c" title={aspect.title} pct={aspect.pct} hue={aspect.slot} i={i} onClick={() => onAspect(aspect)} />
        const cell = aspect.actions[s]
        if (!cell.action) {
          return readOnly
            ? <div key={s} className="aspect-square rounded-[var(--radius-cell)] bg-[var(--cell-empty)]" />
            : <EmptyActionCell key={s} i={i} onClick={() => onAddAction(aspect, s)} />
        }
        return <ActionCell key={s} cell={cell} i={i} onClick={() => onAction(cell)} />
      })}
    </Block>
  )
}
