import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured && import.meta.env.MODE !== 'test') {
  console.error(
    'Supabase belum dikonfigurasi. Salin .env.example ke .env.local lalu isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.',
  )
}

const supabase = createClient(url || 'http://localhost:54321', anonKey || 'missing-anon-key', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

export default supabase
