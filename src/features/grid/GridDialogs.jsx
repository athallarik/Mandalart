import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field, TextInput } from '@/components/ui/Field'
import { ActionEditor } from '@/features/wizard/ActionEditor'
import { validateActionDraft } from '@/features/wizard/wizardModel'
import { useCreateAction, useSaveAspect } from '@/data/hooks'
import { levelStyle } from './layout'

export function AddActionDialog({ target, onClose, today }) {
  const create = useCreateAction()
  const [draft, setDraft] = useState({ title: '', type: 'numeric', unit: 'menit', target: null })
  const [showError, setShowError] = useState(false)
  const error = validateActionDraft(draft)

  async function save() {
    if (!draft.title.trim()) return setShowError(true)
    if (error) return setShowError(true)
    try {
      await create.mutateAsync({ aspectId: target.aspect.id, action: { ...draft, position: target.slot }, today })
      toast.success('Aksi ditambahkan')
      onClose()
    } catch {
      toast.error('Gagal menambah aksi. Coba lagi.')
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Tambah aksi" description={`Untuk aspek ${target.aspect.title}`}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button onClick={save} loading={create.isPending}>Simpan</Button></>}>
      <ActionEditor value={draft} onChange={setDraft} error={showError ? (error ?? (!draft.title.trim() ? 'Beri nama aksinya' : null)) : null} />
    </Dialog>
  )
}

export function AspectTitleDialog({ mandalartId, slot, initial = '', onClose }) {
  const save = useSaveAspect()
  const [title, setTitle] = useState(initial)
  const [error, setError] = useState(null)

  async function submit(e) {
    e?.preventDefault()
    if (!title.trim()) return setError('Beri nama aspeknya')
    try {
      await save.mutateAsync({ mandalartId, position: slot, title })
      onClose()
    } catch {
      toast.error('Gagal menyimpan aspek. Coba lagi.')
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={initial ? 'Ubah nama aspek' : 'Tambah aspek'}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button onClick={submit} loading={save.isPending}>Simpan</Button></>}>
      <form onSubmit={submit}>
        <Field label="Nama aspek" error={error}>
          {({ id, describedBy, invalid }) => <TextInput id={id} autoFocus maxLength={40} value={title} placeholder="mis. Kesehatan"
            onChange={(e) => { setTitle(e.target.value); setError(null) }} aria-describedby={describedBy} aria-invalid={invalid} />}
        </Field>
      </form>
    </Dialog>
  )
}

export function AspectSummaryDialog({ aspect, onClose, onRename, readOnly }) {
  const navigate = useNavigate()
  const actions = aspect.actions.filter((c) => c.action)
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={aspect.title}
      description={aspect.pct == null ? 'Belum ada data minggu ini' : `Rata-rata konsistensi 7 hari: ${Math.round(aspect.pct * 100)}%`}
      footer={readOnly ? null : <Button variant="secondary" onClick={onRename}>Ubah nama</Button>}>
      {actions.length === 0 ? (
        <p className="text-muted">Belum ada aksi di aspek ini. Tutup lalu ketuk kotak kosong di sekitarnya untuk menambah.</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {actions.map((c) => (
            <li key={c.action.id}>
              <button type="button" onClick={() => navigate(`/aksi/${c.action.id}`)}
                className="pressable flex w-full items-center gap-3 rounded-[var(--radius-control)] px-2 py-2.5 text-left hover:bg-sunk">
                <span className="size-4 shrink-0 rounded-[4px] shadow-[inset_0_0_0_1px_var(--rule)]" style={levelStyle(c.level)} aria-hidden />
                <span className="min-w-0 flex-1 truncate">{c.action.title}</span>
                <span className="tabular text-sm text-muted">{c.pct == null ? '—' : `${Math.round(c.pct * 100)}%`}</span>
                <ChevronRight className="size-4 text-muted" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
