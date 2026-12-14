/** Map a Supabase auth error to what the login screen should show. */
export function describeLoginError(error) {
  const msg = (error?.message ?? '').toLowerCase()
  if (msg.includes('signups not allowed') || msg.includes('signup is disabled') || error?.code === 'signup_disabled') {
    return { kind: 'invite-only' }
  }
  if (error?.code === 'invalid_credentials' || msg.includes('invalid login credentials')) {
    return { kind: 'error', message: 'Email atau password salah.' }
  }
  if (error?.code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return { kind: 'error', message: 'Akun ini belum dikonfirmasi. Minta pemilik mencentang “Auto Confirm User” atau mengonfirmasinya di dashboard.' }
  }
  if (error?.status === 429 || msg.includes('rate limit')) {
    return { kind: 'error', message: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu kirim lagi.' }
  }
  const detail = error?.message ? ` (${error.message})` : ''
  return { kind: 'error', message: `Gagal mengirim tautan masuk. Periksa email dan koneksi, lalu coba lagi.${detail}` }
}
