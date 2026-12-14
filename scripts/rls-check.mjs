// Cek RLS di project Supabase asli. Butuh .env.local (URL + anon key) dan
// .env.test.local berisi TEST_A_EMAIL/TEST_A_PASSWORD/TEST_B_EMAIL/TEST_B_PASSWORD
// (dua user undangan yang sudah diberi password di dashboard Supabase).
// Jalankan: node --env-file=.env.local --env-file=.env.test.local scripts/rls-check.mjs
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY
const client = () => createClient(url, key, { auth: { persistSession: false } })

async function signIn(email, password) {
  const c = client()
  const { error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw new Error(`Gagal masuk sebagai ${email}: ${error.message}`)
  return c
}

const a = await signIn(process.env.TEST_A_EMAIL, process.env.TEST_A_PASSWORD)
const b = await signIn(process.env.TEST_B_EMAIL, process.env.TEST_B_PASSWORD)

let { data: m } = await a.from('mandalarts').select('id').eq('status', 'active').maybeSingle()
let created = false
if (!m) {
  ;({ data: m } = await a.from('mandalarts')
    .insert({ goal: 'RLS check', period_start: '2026-01-01', period_end: '2026-12-31' })
    .select('id').single())
  created = true
}

const problems = []
const read = await b.from('mandalarts').select('id').eq('id', m.id)
if (read.data?.length) problems.push('B bisa membaca mandalart A')
const upd = await b.from('mandalarts').update({ goal: 'hacked' }).eq('id', m.id).select('id')
if (upd.data?.length) problems.push('B bisa mengubah mandalart A')
const ins = await b.from('aspects').insert({ mandalart_id: m.id, position: 7, title: 'x' })
if (!ins.error) problems.push('B bisa menambah aspek ke mandalart A')

if (created) await a.from('mandalarts').delete().eq('id', m.id)

if (problems.length) {
  console.error('RLS BERMASALAH:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('RLS OK')
