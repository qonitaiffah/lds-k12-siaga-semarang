import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'

const AuthCtx = createContext({ session: null, isAdmin: false, ready: false })

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (!data.session) setReady(true) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) { setIsAdmin(false); setReady(true); return }
    setReady(false)
    supabase.rpc('is_admin').then(({ data }) => { setIsAdmin(!!data); setReady(true) })
  }, [session])
  return <AuthCtx.Provider value={{ session, isAdmin, ready }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
