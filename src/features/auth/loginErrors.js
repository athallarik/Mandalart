/** Map a Supabase auth error to what the login screen should show. */
export function describeLoginError(error) {
  const msg = (error?.message ?? '').toLowerCase()
  if (msg.includes('signups not allowed') || msg.includes('signup is disabled') || error?.code === 'signup_disabled') {
    return { kind: 'invite-only' }
  }
  if (error?.status === 429 || msg.includes('rate limit')) {
    return { kind: 'error', message: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu kirim lagi.' }
  }
  return { kind: 'error', message: 'Gagal mengirim tautan masuk. Periksa email dan koneksi, lalu coba lagi.' }
}
