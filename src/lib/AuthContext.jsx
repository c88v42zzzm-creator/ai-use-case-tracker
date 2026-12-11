import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const AuthContext = createContext({
  session: null,
  user: null,
  loading: true,
  isManager: false,
  roleLoading: false,
})

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  // The role that was read from profiles, together with the user it belongs to.
  const [loadedRole, setLoadedRole] = useState({ userId: null, role: null })

  const userId = session?.user?.id ?? null

  useEffect(() => {
    // Fires once with INITIAL_SESSION, then on every sign in / sign out / token refresh.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function loadRole() {
      let role = null
      try {
        const { data } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle()
        role = data?.role ?? null
      } catch {
        // If the role cannot be read, the user is treated as an employee.
      }
      if (!cancelled) setLoadedRole({ userId, role })
    }

    loadRole()
    return () => {
      cancelled = true
    }
  }, [userId])

  const roleKnown = loadedRole.userId === userId
  // Only used to decide what to show. The database enforces the real rules (RLS and triggers).
  const isManager = !!userId && roleKnown && loadedRole.role === 'manager'
  const roleLoading = !!userId && !roleKnown

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, loading, isManager, roleLoading }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
