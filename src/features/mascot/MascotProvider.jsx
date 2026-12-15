import { useCallback, useMemo, useRef, useState } from 'react'
import { MascotContext } from './mascotContext'
import { MascotToast } from './MascotToast'
import { ACTION_COOLDOWN_MS, MOMENTS, fill, pickMessage } from './moments'
import * as store from './storage'
import './tunas.css'

/**
 * Hosts Tunas. Anything can call celebrate(kind, vars); quieter moments never
 * interrupt a bigger one that is still on screen.
 */
export function MascotProvider({ children }) {
  const [mode, setModeState] = useState(store.getMode)
  const [current, setCurrent] = useState(null)
  const currentRef = useRef(null)
  const seq = useRef(0)

  const setMode = useCallback((m) => { store.setMode(m); setModeState(m) }, [])

  const dismiss = useCallback(() => { currentRef.current = null; setCurrent(null) }, [])

  const celebrate = useCallback((kind, vars = {}) => {
    const spec = MOMENTS[kind]
    if (!spec || store.getMode() === 'off') return
    const now = Date.now()
    if (kind === 'action') {
      if (now - store.getLastActionAt() < ACTION_COOLDOWN_MS) return
      store.setLastActionAt(now)
    }
    const showing = currentRef.current
    if (showing && MOMENTS[showing.kind].rank > spec.rank) return
    const line = pickMessage(kind, Math.random, store.getLastLine(kind))
    store.setLastLine(kind, line)
    const next = { id: ++seq.current, kind, ...spec, text: fill(line, vars), vars }
    currentRef.current = next
    setCurrent(next)
  }, [])

  const value = useMemo(() => ({ celebrate, mode, setMode }), [celebrate, mode, setMode])

  return (
    <MascotContext.Provider value={value}>
      {children}
      <MascotToast moment={current} calm={mode === 'calm'} onDismiss={dismiss} />
    </MascotContext.Provider>
  )
}
