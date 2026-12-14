import { cn } from '@/lib/cn'
import { RING } from '@/features/grid/layout'


export function StepAspects({ draft, setDraft }) {
  const setTitle = (i, title) => setDraft((d) => ({
    ...d,
    aspects: d.aspects.map((a, k) => (k === i ? { ...a, title } : a)),
  }))

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">Delapan area yang menopang tujuanmu. Boleh diisi sebagian dulu, sisanya bisa ditambah dari grid.</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {RING.map((slot) =>
          slot === -1 ? (
            <div key="goal" className="order-first grid min-h-16 sm:min-h-24 place-items-center rounded-[var(--radius-cell)] bg-kon p-3 text-center font-display text-on-kon sm:order-none">
              <span className="line-clamp-4 text-balance">{draft.goal}</span>
            </div>
          ) : (
            <label key={slot} data-hue={slot} style={{ '--o': slot }} className={cn(
              'order-[var(--o)] flex flex-col sm:order-none sm:min-h-24 gap-1 rounded-[var(--radius-cell)] border bg-surface p-3 transition-[border-color] duration-150 focus-within:border-kon',
              draft.aspects[slot].title.trim() ? 'border-rule-strong' : 'border-dashed border-rule-strong',
            )}>
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted tabular"><span className="dye-dot size-2 rounded-full" aria-hidden />Aspek {slot + 1}</span>
              <input
                value={draft.aspects[slot].title}
                maxLength={40}
                onChange={(e) => setTitle(slot, e.target.value)}
                placeholder="mis. Kesehatan"
                className="w-full bg-transparent font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/60"
              />
            </label>
          ),
        )}
      </div>
    </div>
  )
}
