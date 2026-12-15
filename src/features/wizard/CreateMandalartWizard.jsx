import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { ArrowLeft, Check, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/Button'
import { Mark } from '@/shared/ui/Mark'
import { useActiveMandalart, useCreateMandalart, useToday } from '@/data/hooks'
import { StepGoal } from './StepGoal'
import { StepPeriod } from './StepPeriod'
import { StepAspects } from './StepAspects'
import { StepActions } from './StepActions'
import { draftToPayload, emptyDraft, treeToDraft, validateDraft } from './wizardModel'

const STEPS = [
  { name: 'Tujuan', title: 'Apa tujuan utamamu?', Comp: StepGoal, check: (e) => e.goal },
  { name: 'Periode', title: 'Berapa lama periodenya?', Comp: StepPeriod, check: (e) => e.period },
  { name: 'Aspek', title: 'Delapan aspek pendukung', Comp: StepAspects, check: () => null },
  { name: 'Aksi', title: 'Aksi untuk tiap aspek', Comp: StepActions, check: (e) => e.actions },
]

export default function CreateMandalartWizard() {
  const today = useToday()
  const navigate = useNavigate()
  const { state } = useLocation()
  const active = useActiveMandalart()
  const create = useCreateMandalart()
  const [draft, setDraft] = useState(() => (state?.copyFrom ? treeToDraft(state.copyFrom, today) : emptyDraft(today)))
  const [step, setStep] = useState(0)
  const [showErrors, setShowErrors] = useState(false)

  if (active.data) return <Navigate to="/catat" replace />

  const errors = validateDraft(draft)
  const { title, Comp, check } = STEPS[step]
  const last = step === STEPS.length - 1

  async function next() {
    if (check(errors)) return setShowErrors(true)
    setShowErrors(false)
    if (!last) return setStep(step + 1)
    if (errors.goal) return setStep(0)
    try {
      await create.mutateAsync({ draft: draftToPayload(draft), today })
      toast.success('Mandalart siap. Selamat memulai!')
      navigate('/grid', { replace: true })
    } catch (e) {
      console.error(e)
      toast.error('Gagal menyimpan Mandalart. Cek koneksi lalu coba lagi.')
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-rule bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-[70rem] items-center gap-2.5 px-4 md:px-8">
          <Mark size={24} />
          <span className="text-[1.1875rem] font-bold tracking-[-0.02em]">Mandalart</span>
          <span className="label ml-auto text-muted md:hidden" aria-live="polite">Langkah {step + 1} dari {STEPS.length}</span>
          {state?.copyFrom && (
            <button onClick={() => navigate(-1)} aria-label="Batal" className="pressable grid size-10 place-items-center rounded-[var(--radius-control)] text-muted hover:bg-sunk md:ml-auto"><X className="size-5" aria-hidden /></button>
          )}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[70rem] flex-1 flex-col gap-8 px-4 pb-32 pt-8 md:flex-row md:gap-12 md:px-8">
        <aside className="md:w-56 md:shrink-0">
          <p className="label text-muted">Mandalart baru</p>
          <ol className="mt-4 flex gap-2 md:flex-col md:gap-4" aria-label="Langkah">
            {STEPS.map((s, i) => (
              <li key={s.name} aria-current={i === step ? 'step' : undefined}
                className={`flex flex-1 items-center gap-2.5 md:flex-none ${i <= step ? 'text-ink' : 'text-muted'} ${i === step ? 'font-bold' : 'font-medium'}`}>
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold transition-[background-color] duration-300 ${i < step ? 'bg-done text-white' : i === step ? 'bg-kon text-white' : 'bg-sunk text-muted'}`}>
                  {i < step ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span className="hidden text-sm sm:inline md:text-[0.9375rem]">{s.name}</span>
              </li>
            ))}
          </ol>
          {draft.goal.trim() && step > 0 && (
            <div className="card mt-6 hidden p-4 text-sm md:block">
              <p className="label text-muted">Tujuan</p>
              <p className="mt-1 font-semibold">{draft.goal}</p>
            </div>
          )}
        </aside>

        <main className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>
              <p className="label text-muted">Langkah {step + 1} dari {STEPS.length}</p>
              <h1 className="display mb-6 mt-1.5 text-[2.25rem] text-balance md:text-[2.5rem]">{title}</h1>
              <Comp draft={draft} setDraft={setDraft}
                error={showErrors ? (step === 0 ? errors.goal : errors.period) : undefined}
                errors={showErrors ? errors.actions : undefined} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <footer className="fixed inset-x-0 bottom-0 border-t border-rule bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-[70rem] items-center gap-2 px-4 py-3 md:px-8">
          {step > 0 && (
            <Button variant="quiet" onClick={() => { setShowErrors(false); setStep(step - 1) }}>
              <ArrowLeft className="size-4" aria-hidden />Kembali
            </Button>
          )}
          <Button className="ml-auto min-w-36" onClick={next} loading={create.isPending}>
            {last ? 'Mulai Mandalart' : 'Lanjut'}
          </Button>
        </div>
      </footer>
    </div>
  )
}
