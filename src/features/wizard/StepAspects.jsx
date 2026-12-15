import { cn } from '@/shared/lib/cn'
import { RING } from '@/features/grid/layout'

/** The goal in the middle, eight aspect inputs around it, laid out like the real grid. */
export function StepAspects({ draft, setDraft }) {
  const setTitle = (i, title) => setDraft((d) => ({
    ...d,
    aspects: d.aspects.map((a, k) => (k === i ? { ...a, title } : a)),
  }))

  return (
    <div className="flex flex-col gap-5">
      <p className="max-w-xl text-muted">Area hidup yang menopang tujuanmu. Isi sebagian dulu juga boleh, sisanya bisa ditambah dari grid.</p>
      <div className="grid max-w-[37.5rem] grid-cols-1 gap-2.5 sm:grid-cols-3">
        {RING.map((slot) =>
          slot === -1 ? (
            <div key="goal" className="order-first flex min-h-20 flex-col justify-between gap-2 rounded-[10px] bg-kon p-4 text-white sm:order-none sm:aspect-square">
              <span className="label text-white/80">Tujuan</span>
              <span className="line-clamp-4 text-[1.0625rem] font-bold leading-tight text-balance md:text-[1.25rem]">{draft.goal}</span>
            </div>
          ) : (
            <label key={slot} style={{ '--o': slot }} className={cn(
              'order-[var(--o)] flex flex-col justify-between gap-2 rounded-[10px] bg-surface p-3.5 transition-[border-color,box-shadow] duration-150 focus-within:border-kon focus-within:shadow-[0_0_0_3px_var(--kon-tint)] sm:order-none sm:aspect-square',
              draft.aspects[slot].title.trim() ? 'border border-[#d9cdb9]' : 'border-[1.5px] border-dashed border-rule-strong',
            )}>
              <span className={cn('numeral text-[1.25rem]', draft.aspects[slot].title.trim() ? 'text-kon' : 'text-rule-strong')}>
                {String(slot + 1).padStart(2, '0')}<span className="sr-only"> Aspek {slot + 1}</span>
              </span>
              <input
                value={draft.aspects[slot].title}
                maxLength={40}
                onChange={(e) => setTitle(slot, e.target.value)}
                placeholder="mis. Kesehatan"
                className="w-full bg-transparent text-[1.0625rem] font-bold text-ink outline-none placeholder:font-medium placeholder:text-muted/60"
              />
            </label>
          ),
        )}
      </div>
    </div>
  )
}
