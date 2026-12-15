import { useEffect, useMemo, useRef } from 'react'
import { isAchieved } from '@/domain/achievement'
import { useMascot } from './mascotContext'
import { biggest, crossedMilestone, diffMoments, snapshot } from './moments'
import { gapBefore } from './growth'
import { hasFlag, setFlag } from './storage'

/**
 * Watches the Catat sheet and lets Tunas react to what was just achieved.
 * Nothing fires on first load or when switching days: only changes the user makes.
 * @param {{tree: object|null, groups: {id: string, actions: object[]}[], logsByAction: Map, date: string, today: string, growth: ReturnType<import('./growth').growthOf>, ready: boolean}} p
 */
export function useLogCelebrations({ tree, groups, logsByAction, date, today, growth, ready }) {
  const { celebrate } = useMascot()
  const snap = useMemo(
    () => snapshot(groups, (id) => {
      const a = groups.flatMap((g) => g.actions).find((x) => x.id === id)
      return isAchieved(a, logsByAction.get(id)?.get(date), date)
    }),
    [groups, logsByAction, date],
  )
  const prev = useRef(null)

  useEffect(() => {
    if (!ready || !tree) return
    const key = `${tree.id}:${date}`
    const p = prev.current
    prev.current = { key, snap, streak: growth.streak, lastActiveBefore: growth.lastActiveBefore }
    if (!p || p.key !== key) return

    const found = diffMoments(p.snap, snap)
    if (!found.length) return
    const vars = { leaves: growth.leaves, flower: growth.flower }

    if (date === today) {
      const n = crossedMilestone(p.streak, growth.streak)
      if (n && !hasFlag(`streak:${tree.id}:${n}`)) {
        setFlag(`streak:${tree.id}:${n}`)
        found.push({ kind: 'streak', n })
      }
      if (p.snap.done.size === 0 && gapBefore(p.lastActiveBefore, today) >= 2 && !hasFlag(`comeback:${today}`)) {
        setFlag(`comeback:${today}`)
        found.push({ kind: 'comeback' })
      }
    }

    const m = biggest(found)
    const aspect = m.aspectId ? groups.find((g) => g.id === m.aspectId)?.title : undefined
    celebrate(m.kind, { ...vars, aspect, n: m.n })
  }, [ready, tree, date, today, snap, growth, groups, celebrate])
}
