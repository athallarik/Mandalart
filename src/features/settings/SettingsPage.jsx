import { useMemo, useState } from 'react'
import { LogOut, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import supabase from '@/lib/supabase'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field, TextInput, inputClass } from '@/components/ui/Field'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDeleteAccount, useProfile, useUpdateProfile } from '@/data/hooks'

const ID_ZONES = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']
const ZONE_LABEL = { 'Asia/Jakarta': 'WIB — Asia/Jakarta', 'Asia/Makassar': 'WITA — Asia/Makassar', 'Asia/Jayapura': 'WIT — Asia/Jayapura' }

function zones() {
  const all = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  return [...ID_ZONES, ...all.filter((z) => !ID_ZONES.includes(z))]
}

function ProfileForm({ profile }) {
  const update = useUpdateProfile()
  const [name, setName] = useState(profile.displayName)
  const [tz, setTz] = useState(profile.timezone)
  const options = useMemo(() => zones(), [])
  const dirty = name !== profile.displayName || tz !== profile.timezone

  async function save(e) {
    e.preventDefault()
    try {
      await update.mutateAsync({ id: profile.id, displayName: name.trim(), timezone: tz })
      toast.success('Pengaturan disimpan')
    } catch {
      toast.error('Gagal menyimpan. Coba lagi.')
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5 rounded-[var(--radius-panel)] border border-rule bg-surface p-5">
      <p className="text-sm text-muted">Masuk sebagai <span className="text-ink">{profile.email}</span></p>
      <Field label="Nama">
        {({ id }) => <TextInput id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
      </Field>
      <Field label="Zona waktu" hint="Menentukan kapan “hari ini” berganti.">
        {({ id, describedBy }) => (
          <select id={id} className={inputClass} value={tz} onChange={(e) => setTz(e.target.value)} aria-describedby={describedBy}>
            {options.map((z) => <option key={z} value={z}>{ZONE_LABEL[z] ?? z}</option>)}
          </select>
        )}
      </Field>
      <div className="flex justify-end">
        <Button type="submit" disabled={!dirty} loading={update.isPending}>Simpan</Button>
      </div>
    </form>
  )
}

function DangerZone() {
  const del = useDeleteAccount()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState('')

  async function run() {
    try { await del.mutateAsync() } catch { toast.error('Akun gagal dihapus. Coba lagi.') }
  }

  return (
    <section className="flex flex-col gap-3 rounded-[var(--radius-panel)] border border-rule bg-surface p-5">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => supabase.auth.signOut()}><LogOut className="size-4" strokeWidth={1.75} aria-hidden />Keluar</Button>
        <Button variant="danger" onClick={() => setOpen(true)}><Trash2 className="size-4" strokeWidth={1.75} aria-hidden />Hapus akun</Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={(o) => { setOpen(o); setConfirm('') }}
        title="Hapus akun?"
        description="Semua Mandalart, catatan, dan arsip kamu akan hilang permanen. Ini tidak bisa dibatalkan."
        footer={<>
          <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
          <Button variant="danger" disabled={confirm !== 'HAPUS'} loading={del.isPending} onClick={run}>Hapus permanen</Button>
        </>}
      >
        <Field label="Ketik HAPUS untuk konfirmasi">
          {({ id }) => <TextInput id={id} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" autoCapitalize="characters" />}
        </Field>
      </Dialog>
    </section>
  )
}

export default function SettingsPage() {
  const { data: profile, isLoading } = useProfile()
  return (
    <Page title="Akun" width="max-w-xl">
      <div className="flex flex-col gap-4">
        {isLoading || !profile ? <Skeleton className="h-72" /> : <ProfileForm key={profile.id + profile.timezone} profile={profile} />}
        <DangerZone />
      </div>
    </Page>
  )
}
