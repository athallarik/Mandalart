import { createContext, useContext, useEffect, useState } from 'react'
import supabase from './supabase'
import { queryClient } from './queryClient'

// eslint-disable-next-line react-refresh/only-export-components
export const SessionContext = createContext({ session: null, loading: true })

export function SessionProvider({ children }) {
  const [state, setState] = useState({ session: null, loading: true })

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setState({ session: data.session, loading: false }))
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') queryClient.clear()
      setState({ session, loading: false })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSession = () => useContext(SessionContext)
