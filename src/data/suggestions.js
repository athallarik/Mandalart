import supabase from '@/shared/lib/supabase'
import { planSuggestions } from './suggestionPlan'

export async function fetchSuggestions(actionIds) {
  if (!actionIds.length) return []
  const { data, error } = await supabase.from('suggestions')
    .select('id, action_id, kind, from_target, to_target, resolved, resolved_at')
    .in('action_id', actionIds)
  if (error) throw error
  return data
}

/** Insert any newly-qualifying suggestions. Returns true when something was added. */
export async function ensureSuggestions(tree, logsByAction, suggestionRows, ctx) {
  const rows = planSuggestions(tree, logsByAction, suggestionRows, ctx)
  if (!rows.length) return false
  // the partial unique index makes a race between two tabs harmless
  const { error } = await supabase.from('suggestions').insert(rows)
  if (error && error.code !== '23505') throw error
  return true
}

export async function dismissSuggestion(id) {
  const { error } = await supabase.from('suggestions')
    .update({ resolved: 'dismissed', resolved_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}
