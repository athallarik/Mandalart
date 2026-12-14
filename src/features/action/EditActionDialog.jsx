import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { addDays } from '@/domain/dates'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field, TextInput } from '@/components/ui/Field'
import { useRemoveAction, useSetTarget, useUpdateAction } from '@/data/hooks'

export function EditActionDialog({ action, today, onClose }) {
  const navigate = useNavigate()
  const update = useUpdateAction()
  const setTarget = useSetTarget()
  const remove = useRemoveAction()
  const [title, setTitle] = useState(action.title)
  const [unit, setUnit] = useState(action.unit ?? '')
  const [target, setTargetValue] = useState(action.currentTarget ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState(null)
  const numeric = action.type === 'numeric'

  async function save(e) {
    e?.preventDefault()
    if (!title.trim()) return setError('Beri nama aksinya')
    if (numeric && !(Number(target) > 0)) return setError('Target harus lebih dari 0')
    try {
      await update.mutateAsync({ id: action.id, patch: { title, unit: numeric ? unit : undefined } })
      if (numeric && Number(target) !== Number(action.currentTarget)) {
        await setTarget.mutateAsync({ actionId: action.id, target: Number(target), reason: 'manual', effectiveFrom: addDays(today, 1) })
      }
      toast.success('Aksi diperbarui')
      onClose()
    } catch { toast.error('Gagal menyimpan. Coba lagi.') }
  }

  async function doRemove() {
    try {
      await remove.mutateAsync(action.id)
      toast.success('Aksi dihapus. Riwayatnya tetap tersimpan di arsip.')
      navigate('/', { replace: true })
    } catch { toast.error('Gagal menghapus. Coba lagi.') }
  }

  if (confirmDelete) {
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()} title="Hapus aksi ini?"
        description="Aksi hilang dari grid dan daftar harian. Catatan lamanya tetap ada di arsip periode ini."
        footer={<><Button variant="ghost" onClick={() => setConfirmDelete(false)}>Batal</Button><Button variant="danger" loading={remove.isPending} onClick={doRemove}>Hapus</Button></>}>
        <p className="font-medium">{action.title}</p>
      </Dialog>
    )
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Ubah aksi"
      footer={<>
        <Button variant="quiet" className="mr-auto" onClick={() => setConfirmDelete(true)}>Hapus aksi</Button>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button onClick={save} loading={update.isPending || setTarget.isPending}>Simpan</Button>
      </>}>
      <form onSubmit={save} className="flex flex-col gap-4">
        <Field label="Nama aksi">{({ id }) => <TextInput id={id} value={title} maxLength={60} onChange={(e) => { setTitle(e.target.value); setError(null) }} />}</Field>
        {numeric && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Target per hari" hint="Berlaku mulai besok">
              {({ id, describedBy }) => <TextInput id={id} type="number" inputMode="decimal" min={0} step="any" className="tabular" value={target} aria-describedby={describedBy}
                onChange={(e) => { setTargetValue(e.target.value); setError(null) }} />}
            </Field>
            <Field label="Satuan">{({ id }) => <TextInput id={id} value={unit} maxLength={16} onChange={(e) => setUnit(e.target.value)} />}</Field>
          </div>
        )}
        <p className="text-sm text-muted">Tipe aksi tidak bisa diubah setelah dibuat, supaya riwayatnya tetap masuk akal. Kalau perlu tipe lain, hapus lalu buat aksi baru.</p>
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      </form>
    </Dialog>
  )
}
