import { LockKeyhole } from 'lucide-react'

export function InviteOnlyNotice({ email }) {
  return (
    <div className="flex gap-3 rounded-[var(--radius-panel)] border border-rule bg-sunk p-4" role="status">
      <LockKeyhole className="mt-0.5 size-5 shrink-0 text-kon" strokeWidth={1.75} aria-hidden />
      <div>
        <p className="font-medium">Web ini masih tertutup</p>
        <p className="mt-1 text-sm text-muted">
          {email ? <><span className="text-ink">{email}</span> belum diundang. </> : null}
          Minta undangan ke pemilik, lalu masuk lagi dengan email yang diundang.
        </p>
      </div>
    </div>
  )
}
