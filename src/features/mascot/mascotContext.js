import { createContext, useContext } from 'react'

export const MascotContext = createContext({ celebrate: () => {}, mode: 'off', setMode: () => {} })

/** celebrate(kind, vars) shows Tunas for a moment; mode/setMode drive the Akun setting. */
export const useMascot = () => useContext(MascotContext)
