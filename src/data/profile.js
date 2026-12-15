import supabase from '@/shared/lib/supabase'

export async function fetchProfile() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  if (error) throw error
  return {
    id: user.id,
    email: user.email,
    displayName: data?.display_name ?? '',
    timezone: data?.timezone ?? 'Asia/Jakarta',
  }
}

export async function updateProfile(id, { displayName, timezone }) {
  const patch = {}
  if (displayName !== undefined) patch.display_name = displayName
  if (timezone !== undefined) patch.timezone = timezone
  const { error } = await supabase.from('profiles').update(patch).eq('id', id)
  if (error) throw error
}

export async function deleteAccount() {
  const { error } = await supabase.rpc('delete_account')
  if (error) throw error
  await supabase.auth.signOut()
}
