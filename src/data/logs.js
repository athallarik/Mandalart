import supabase from '@/lib/supabase'
import { buildLogUpsert, toLog } from './mappers'

/** Logs for every action of a mandalart in [from, to]. */
export async function fetchLogs(actionIds, from, to) {
  if (!actionIds.length) return []
  const { data, error } = await supabase.from('logs')
    .select('action_id, log_date, value, done')
    .in('action_id', actionIds).gte('log_date', from).lte('log_date', to)
  if (error) throw error
  return data.map(toLog)
}

export async function upsertLog(actionId, date, patch) {
  const { row, onConflict } = buildLogUpsert(actionId, date, patch)
  const { error } = await supabase.from('logs').upsert(row, { onConflict })
  if (error) throw error
}

/** Group logs as actionId -> (date -> log). */
export function indexLogs(logs) {
  const out = new Map()
  for (const l of logs) {
    if (!out.has(l.actionId)) out.set(l.actionId, new Map())
    out.get(l.actionId).set(l.date, l)
  }
  return out
}
