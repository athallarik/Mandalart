import { useState } from 'react'
import { Navigate } from 'react-router'
import { MailCheck } from 'lucide-react'
import supabase from '@/lib/supabase'
import { useSession } from '@/lib/session'
import { Button } from '@/components/ui/Button'
import { Field, TextInput } from '@/components/ui/Field'
import { Mark } from '@/components/Mark'
import { InviteOnlyNotice } from './InviteOnlyNotice'
import { Segmented } from '@/components/ui/Segmented'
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
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3">
          <Mark size={36} />
          <span className="font-display text-2xl">Mandalart</span>
        </div>
        <h1 className="mt-8 text-[1.75rem] font-bold leading-tight text-balance">Satu tujuan, delapan arah, enam puluh empat langkah.</h1>
        <p className="mt-3 text-muted">Masuk untuk mencatat progres hari ini.</p>

        {status.kind === 'sent' ? (
          <div className="mt-8 flex gap-3 rounded-[var(--radius-panel)] border border-rule bg-surface p-4" role="status">
            <MailCheck className="mt-0.5 size-5 shrink-0 text-kon" strokeWidth={1.75} aria-hidden />
            <div>
              <p className="font-medium">Cek email kamu</p>
              <p className="mt-1 text-sm text-muted">Tautan masuk sudah dikirim ke <span className="text-ink">{email}</span>. Buka dari perangkat ini.</p>
              <button className="mt-3 text-sm font-medium text-kon underline underline-offset-4" onClick={() => setStatus({ kind: 'idle' })}>Pakai email lain</button>
            </div>
          </div>
        ) : (
          <form onSubmit={sendLink} className="mt-8 flex flex-col gap-4" noValidate>
            <Segmented label="Cara masuk" value={mode} className="w-full [&>button]:flex-1"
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
            {mode === 'password' && <p className="-mt-1 text-sm text-muted">Lupa password? Pakai tautan email, atau minta pemilik mengaturnya ulang.</p>}
            <div className="flex items-center gap-3 text-sm text-muted" aria-hidden>
              <span className="h-px flex-1 bg-rule" />atau<span className="h-px flex-1 bg-rule" />
            </div>
            <Button type="button" variant="secondary" size="lg" onClick={google}><GoogleIcon />Masuk dengan Google</Button>
          </form>
        )}
      </div>
    </main>
  )
}
