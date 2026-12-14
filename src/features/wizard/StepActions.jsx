import { useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ActionEditor } from './ActionEditor'

export function StepActions({ draft, setDraft, errors }) {
  const filled = draft.aspects.map((a, i) => ({ ...a, i })).filter((a) => a.title.trim())
  const [active, setActive] = useState(filled[0]?.i ?? null)
  const current = active != null && draft.aspects[active]?.title.trim() ? active : filled[0]?.i ?? null

  if (current == null) {
    return <p className="text-muted">Belum ada aspek. Kembali ke langkah sebelumnya untuk mengisi minimal satu aspek, atau lewati dan isi aksi nanti dari grid.</p>
  }

  const actions = draft.aspects[current].actions
  const setAction = (j, val) => setDraft((d) => ({
    ...d,
    aspects: d.aspects.map((a, k) => (k === current ? { ...a, actions: a.actions.map((x, m) => (m === j ? val : x)) } : a)),
  }))
  const nextFree = actions.findIndex((x) => x == null)

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">Untuk tiap aspek, tulis langkah konkret yang bisa kamu lakukan. Maksimal 8 per aspek.</p>
      <div role="tablist" aria-label="Aspek" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {filled.map((a) => {
          const count = a.actions.filter((x) => x?.title?.trim()).length
          const hasError = Object.keys(errors ?? {}).some((k) => k.startsWith(`${a.i}:`))
          return (
            <button key={a.i} role="tab" aria-selected={a.i === current} onClick={() => setActive(a.i)}
              className={cn(
                'pressable flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-[background-color,border-color,color] duration-150',
                a.i === current ? 'border-kon bg-kon text-on-kon' : 'border-rule bg-surface text-ink hover:border-rule-strong',
                hasError && a.i !== current && 'border-danger',
              )}>
              {a.title}
              <span className={cn('tabular text-xs', a.i === current ? 'text-on-kon/80' : 'text-muted')}>{count}/8</span>
            </button>
          )
        })}
      </div>
      <ul className="flex flex-col gap-3" role="tabpanel">
        {actions.map((a, j) => a && (
          <li key={j} className="rounded-[var(--radius-panel)] border border-rule bg-surface p-4">
            <ActionEditor value={a} error={errors?.[`${current}:${j}`]} onChange={(v) => setAction(j, v)} onRemove={() => setAction(j, null)} />
          </li>
        ))}
      </ul>
      {nextFree !== -1 && (
        <button type="button" onClick={() => setAction(nextFree, { title: '', type: 'numeric', unit: 'menit', target: null })}
          className="pressable flex h-12 items-center justify-center gap-2 rounded-[var(--radius-panel)] border border-dashed border-rule-strong text-[0.9375rem] font-medium text-muted transition-[border-color,color] duration-150 hover:border-kon hover:text-kon">
          <Plus className="size-4" aria-hidden /> Tambah aksi untuk {draft.aspects[current].title}
        </button>
      )}
    </div>
  )
}
