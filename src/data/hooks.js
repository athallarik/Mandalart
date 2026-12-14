import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/lib/session'
import { todayInTz } from '@/domain/dates'
import { allActions } from './mappers'
import { deleteAccount, fetchProfile, updateProfile } from './profile'
import {
  archiveMandalart, createAction, createMandalart, fetchActiveMandalart, fetchArchivedMandalarts,
  fetchMandalart, removeAction, saveAspect, setTarget, updateAction,
} from './mandalart'
import { fetchLogs, indexLogs, upsertLog } from './logs'
import { dismissSuggestion, ensureSuggestions, fetchSuggestions } from './suggestions'

export function useProfile() {
  const { session } = useSession()
  return useQuery({ queryKey: ['profile', session?.user?.id], queryFn: fetchProfile, enabled: Boolean(session) })
}

export const useTimezone = () => useProfile().data?.timezone ?? 'Asia/Jakarta'

/** Today's date in the user's timezone; ticks over at midnight. */
export function useToday() {
  const tz = useTimezone()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])
  return todayInTz(tz, new Date(now))
}

export function useActiveMandalart() {
  const profile = useProfile()
  const tz = profile.data?.timezone
  return useQuery({
    queryKey: ['mandalart', 'active', tz],
    queryFn: () => fetchActiveMandalart(tz),
    enabled: Boolean(tz),
  })
}

export function useMandalart(id) {
  const tz = useProfile().data?.timezone
  return useQuery({ queryKey: ['mandalart', id, tz], queryFn: () => fetchMandalart(id, tz), enabled: Boolean(tz && id) })
}

export function useArchivedMandalarts() {
  const { session } = useSession()
  return useQuery({ queryKey: ['mandalart', 'archived'], queryFn: fetchArchivedMandalarts, enabled: Boolean(session) })
}

const actionIdsOf = (tree) => (tree ? allActions(tree).map((a) => a.id) : [])

/** Logs of a tree in [from, to], returned raw and indexed. */
export function useLogs(tree, from, to) {
  const ids = actionIdsOf(tree)
  const q = useQuery({
    queryKey: ['logs', tree?.id, from, to],
    queryFn: () => fetchLogs(ids, from, to),
    enabled: Boolean(tree && from && to),
  })
  const byAction = useMemo(() => indexLogs(q.data ?? []), [q.data])
  return { ...q, byAction }
}

/**
 * Optimistic, debounced (400 ms per action+day) log saving. Last write wins.
 * @returns {(actionId: string, date: string, patch: {value?: number|null, done?: boolean|null}) => void}
 */
export function useUpsertLog(mandalartId) {
  const qc = useQueryClient()
  const timers = useRef(new Map())
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), [])

  return (actionId, date, patch) => {
    qc.setQueriesData({ queryKey: ['logs', mandalartId] }, (old) => {
      if (!old) return old
      const rest = old.filter((l) => !(l.actionId === actionId && l.date === date))
      const prev = old.find((l) => l.actionId === actionId && l.date === date)
      return [...rest, { actionId, date, value: null, done: null, ...prev, ...patch }]
    })
    const key = `${actionId}|${date}`
    clearTimeout(timers.current.get(key))
    timers.current.set(key, setTimeout(async () => {
      timers.current.delete(key)
      try {
        await upsertLog(actionId, date, patch)
      } catch (e) {
        console.error(e)
        toast.error('Catatan gagal disimpan. Cek koneksi lalu coba lagi.')
        qc.invalidateQueries({ queryKey: ['logs', mandalartId] })
      }
    }, 400))
  }
}

export function useSuggestions(tree) {
  const ids = actionIdsOf(tree)
  return useQuery({ queryKey: ['suggestions', tree?.id], queryFn: () => fetchSuggestions(ids), enabled: Boolean(tree) })
}

/** Keeps suggestion rows in sync with logs (on open and after logging). */
export function useSuggestionSync(tree, logsByAction, suggestionRows, today) {
  const qc = useQueryClient()
  const tz = useTimezone()
  useEffect(() => {
    if (!tree || tree.status !== 'active' || !suggestionRows) return
    const t = setTimeout(async () => {
      try {
        if (await ensureSuggestions(tree, logsByAction, suggestionRows, { today, tz })) {
          qc.invalidateQueries({ queryKey: ['suggestions', tree.id] })
        }
      } catch (e) { console.error(e) }
    }, 800)
    return () => clearTimeout(t)
  }, [tree, logsByAction, suggestionRows, today, tz, qc])
}

function useInvalidatingMutation(mutationFn, keys = [['mandalart'], ['suggestions'], ['logs']]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => Promise.all(keys.map((k) => qc.invalidateQueries({ queryKey: k }))),
  })
}

export const useCreateMandalart = () => useInvalidatingMutation(({ draft, today }) => createMandalart(draft, today))
export const useSaveAspect = () => useInvalidatingMutation(({ mandalartId, position, title }) => saveAspect(mandalartId, position, title))
export const useCreateAction = () => useInvalidatingMutation(({ aspectId, action, today }) => createAction(aspectId, action, today))
export const useUpdateAction = () => useInvalidatingMutation(({ id, patch }) => updateAction(id, patch))
export const useRemoveAction = () => useInvalidatingMutation((id) => removeAction(id))
export const useSetTarget = () => useInvalidatingMutation(({ actionId, target, reason, effectiveFrom }) => setTarget(actionId, target, reason, effectiveFrom))
export const useResolveSuggestion = () => useInvalidatingMutation((id) => dismissSuggestion(id), [['suggestions']])
export const useArchiveMandalart = () => useInvalidatingMutation((id) => archiveMandalart(id))
export const useUpdateProfile = () => useInvalidatingMutation(({ id, ...patch }) => updateProfile(id, patch), [['profile'], ['mandalart']])
export const useDeleteAccount = () => useMutation({ mutationFn: deleteAccount })
