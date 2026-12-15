import { useState } from 'react'
import { Navigate } from 'react-router'
import { MailCheck } from 'lucide-react'
import supabase from '@/shared/lib/supabase'
import { useSession } from '@/shared/lib/session'
import { Button } from '@/shared/ui/Button'
import { Field, TextInput } from '@/shared/ui/Field'
import { Mark } from '@/shared/ui/Mark'
import { InviteOnlyNotice } from './InviteOnlyNotice'
import { Segmented } from '@/shared/ui/Segmented'
import { describeLoginError } from './loginErrors'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  )
}

export default function LoginPage() {
  const { session } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('password')
  const [status, setStatus] = useState(() => {
    // OAuth errors (e.g. an uninvited Google account) come back in the URL
    const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search)
    const desc = params.get('error_description')
    return desc ? describeLoginError({ message: desc }) : { kind: 'idle' }
  })

  if (session) return <Navigate to="/" replace />

  async function signInPassword() {
    if (!password) return setStatus({ kind: 'error', message: 'Isi password dulu.' })
    setStatus({ kind: 'sending' })
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) console.error(error)
    setStatus(error ? describeLoginError(error) : { kind: 'idle' })
  }

  async function sendLink(e) {
    e.preventDefault()
    if (!email.trim()) return setStatus({ kind: 'error', message: 'Isi email dulu.' })
    if (mode === 'password') return signInPassword()
    setStatus({ kind: 'sending' })
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
    })
    if (error) console.error(error)
    setStatus(error ? describeLoginError(error) : { kind: 'sent' })
  }

  async function google() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })
    if (error) setStatus(describeLoginError(error))
  }

  return (
    <main className="flex min-h-dvh flex-col lg:flex-row">
      <Intro />
      <section className="flex flex-1 items-center justify-center px-5 py-10 lg:px-8" aria-label="Masuk">
        <div className="card w-full max-w-[26.25rem] p-6 md:p-8">
          <h2 className="text-[1.75rem] font-bold tracking-[-0.02em]">Masuk</h2>
          <p className="mt-1 text-muted">Lanjutkan lembar hari ini.</p>

          {status.kind === 'sent' ? (
            <div className="mt-6 flex gap-3 rounded-[var(--radius-control)] bg-done-tint p-4" role="status">
              <MailCheck className="mt-0.5 size-5 shrink-0 text-done" strokeWidth={1.75} aria-hidden />
              <div>
                <p className="font-semibold">Cek email kamu</p>
                <p className="mt-1 text-sm text-muted">Tautan masuk sudah dikirim ke <span className="text-ink">{email}</span>. Buka dari perangkat ini.</p>
                <button className="mt-3 text-sm font-semibold text-kon underline underline-offset-4" onClick={() => setStatus({ kind: 'idle' })}>Pakai email lain</button>
              </div>
            </div>
          ) : (
            <form onSubmit={sendLink} className="mt-6 flex flex-col gap-[1.125rem]" noValidate>
              <Segmented label="Cara masuk" value={mode} className="grid w-full grid-cols-2"
                onChange={(m) => { setMode(m); setStatus({ kind: 'idle' }) }}
                options={[{ value: 'password', label: 'Password' }, { value: 'link', label: 'Tautan email' }]} />
              <Field label="Email" error={status.kind === 'error' ? status.message : undefined}>
                {({ id, describedBy, invalid }) => (
                  <TextInput id={id} type="email" autoComplete="email" inputMode="email" placeholder="nama@email.com"
                    value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} />
                )}
              </Field>
              {mode === 'password' && (
                <Field label="Password">
                  {({ id }) => (
                    <TextInput id={id} type="password" autoComplete="current-password" value={password}
                      onChange={(e) => setPassword(e.target.value)} />
                  )}
                </Field>
              )}
              {status.kind === 'invite-only' && <InviteOnlyNotice email={email} />}
              <Button type="submit" size="lg" loading={status.kind === 'sending'}>{mode === 'password' ? 'Masuk' : 'Kirim tautan masuk'}</Button>
              <div className="flex items-center gap-3 text-[0.8125rem] text-muted" aria-hidden>
                <span className="h-px flex-1 bg-rule" />atau<span className="h-px flex-1 bg-rule" />
              </div>
              <Button type="button" variant="secondary" size="lg" onClick={google}><GoogleIcon />Masuk dengan Google</Button>
              <p className="text-[0.8125rem] text-muted">
                {mode === 'password' ? 'Lupa password? Pakai tautan email. ' : ''}Web ini masih tertutup. Belum punya akses? Minta undangan ke pemilik.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}

const monthYear = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const weekdayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' })

/** Terracotta panel with a wall-calendar sheet showing today. */
function Intro() {
  const now = new Date()
  return (
    <section className="flex flex-col justify-between gap-10 bg-kon px-6 py-8 text-[#fff6ee] lg:min-h-dvh lg:flex-[1_1_50%] lg:px-16 lg:py-14" aria-label="Pengantar">
      <div className="flex items-center gap-2.5">
        <span className="flex rounded-md bg-[#fff6ee] p-[3px]"><Mark size={24} /></span>
        <span className="text-[1.25rem] font-bold">Mandalart</span>
      </div>
      <div className="hidden w-full max-w-[23.75rem] overflow-hidden rounded-[var(--radius-panel)] bg-surface text-ink shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)] lg:block" aria-hidden>
        <div className="flex h-10 items-center justify-between bg-ink px-[1.125rem] text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-[#fff6ee]">
          {monthYear.format(now)}
          <span className="flex gap-3.5"><span className="size-2.5 rounded-full bg-kon" /><span className="size-2.5 rounded-full bg-kon" /></span>
        </div>
        <div className="px-6 pb-5 pt-4">
          <p className="label capitalize text-muted">{weekdayName.format(now)}</p>
          <p className="numeral text-[9.375rem]">{now.getDate()}</p>
        </div>
      </div>
      <div>
        <h1 className="max-w-[32.5rem] text-[2.25rem] font-bold leading-[1.05] tracking-[-0.02em] text-balance lg:text-[2.875rem]">Satu tujuan, delapan arah, enam puluh empat langkah.</h1>
        <p className="mt-3.5 max-w-[28.75rem] text-[1.0625rem] opacity-85">Isi satu lembar tiap hari. Lihat dirimu tumbuh pelan-pelan.</p>
      </div>
    </section>
  )
}
