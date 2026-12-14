import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { ArrowLeft, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Mark } from '@/components/Mark'
import { useActiveMandalart, useCreateMandalart, useToday } from '@/data/hooks'
import { StepGoal } from './StepGoal'
import { StepPeriod } from './StepPeriod'
import { StepAspects } from './StepAspects'
import { StepActions } from './StepActions'
import { draftToPayload, emptyDraft, treeToDraft, validateDraft } from './wizardModel'

const STEPS = [
  { title: 'Apa tujuan utamamu?', Comp: StepGoal, check: (e) => e.goal },
  { title: 'Berapa lama periodenya?', Comp: StepPeriod, check: (e) => e.period },
  { title: 'Delapan aspek pendukung', Comp: StepAspects, check: () => null },
  { title: 'Aksi untuk tiap aspek', Comp: StepActions, check: (e) => e.actions },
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

  if (active.data) return <Navigate to="/" replace />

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
      navigate('/', { replace: true })
    } catch (e) {
      console.error(e)
      toast.error('Gagal menyimpan Mandalart. Cek koneksi lalu coba lagi.')
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-rule pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
          <Mark size={22} />
          <span className="display text-[1.0625rem]">Mandalart baru</span>
          <span className="label ml-auto text-muted" aria-live="polite">Langkah {step + 1} dari {STEPS.length}</span>
          {state?.copyFrom && (
            <button onClick={() => navigate(-1)} aria-label="Batal" className="pressable grid size-10 place-items-center rounded-none text-muted hover:bg-sunk"><X className="size-5" aria-hidden /></button>
          )}
        </div>
        <div className="mx-auto flex max-w-2xl gap-1 px-4 pb-3" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s.title} className={`h-[3px] flex-1 transition-[background-color] duration-300 ${i < step ? 'bg-ink' : i === step ? 'bg-shu' : 'bg-rule'}`} />
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>
            <p className="numeral mb-3 text-[1rem] text-shu">{String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</p>
            <h1 className="display mb-8 text-[2.25rem] text-balance md:text-[3rem]">{title}</h1>
            <Comp draft={draft} setDraft={setDraft}
              error={showErrors ? (step === 0 ? errors.goal : errors.period) : undefined}
              errors={showErrors ? errors.actions : undefined} />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-rule bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3">
          {step > 0 && (
            <Button variant="ghost" onClick={() => { setShowErrors(false); setStep(step - 1) }}>
              <ArrowLeft className="size-4" aria-hidden />Kembali
            </Button>
          )}
          <Button className="ml-auto min-w-32" onClick={next} loading={create.isPending}>
            {last ? 'Mulai Mandalart' : 'Lanjut'}
          </Button>
        </div>
      </footer>
    </div>
  )
}
