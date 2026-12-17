import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../lib/api'

const ADMIN_USER = 'admin'
const ADMIN_PASS = 'Porsche13821'
const ADMIN_SESSION_KEY = 'gar-admin-session'

export const GARAGE_PROFILE_ID = 'garage-official'

type AuthContextValue = {
  // Admin
  isAdmin: boolean
  loginAdmin: (user: string, pass: string) => boolean
  logoutAdmin: () => void
  // Membres
  session: Session | null
  profile: Profile | null
  refreshProfile: () => Promise<void>
  signUpMember: (
    pseudo: string,
    email: string,
    password: string,
    extra?: { avatar?: string; cars?: string },
  ) => Promise<{ error: string | null }>
  signInMember: (email: string, password: string) => Promise<{ error: string | null }>
  signOutMember: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(
    () => sessionStorage.getItem(ADMIN_SESSION_KEY) === '1',
  )
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      if (!session) {
        setProfile(null)
        return
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle()
      if (!cancelled) setProfile((data as Profile) ?? null)
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [session])

  const value = useMemo<AuthContextValue>(
    () => ({
      isAdmin,
      loginAdmin: (user, pass) => {
        const ok = user.trim().toLowerCase() === ADMIN_USER && pass === ADMIN_PASS
        if (ok) {
          sessionStorage.setItem(ADMIN_SESSION_KEY, '1')
          setIsAdmin(true)
        }
        return ok
      },
      logoutAdmin: () => {
        sessionStorage.removeItem(ADMIN_SESSION_KEY)
        setIsAdmin(false)
      },
      session,
      profile,
      refreshProfile: async () => {
        if (!session) return
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle()
        setProfile((data as Profile) ?? null)
      },
      signUpMember: async (pseudo, email, password, extra) => {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) return { error: traduireErreur(error.message) }
        if (data.user) {
          const { error: pError } = await supabase.from('profiles').insert({
            id: data.user.id,
            pseudo: pseudo.trim(),
            avatar: extra?.avatar ?? '',
            cars: extra?.cars ?? '',
          })
          if (pError) return { error: 'Compte créé mais profil incomplet : reconnectez-vous.' }
        }
        return { error: null }
      },
      signInMember: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return { error: traduireErreur(error.message) }
        return { error: null }
      },
      signOutMember: async () => {
        await supabase.auth.signOut()
        setProfile(null)
      },
    }),
    [isAdmin, session, profile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function traduireErreur(message: string): string {
  if (message.includes('already registered') || message.includes('already exists')) {
    return 'Un compte existe déjà avec cet email.'
  }
  if (message.includes('Invalid login')) {
    return 'Email ou mot de passe incorrect.'
  }
  if (message.includes('Password') && message.includes('6')) {
    return 'Le mot de passe doit contenir au moins 6 caractères.'
  }
  if (message.includes('rate limit')) {
    return 'Trop de tentatives : réessayez dans quelques instants.'
  }
  return 'Connexion impossible : vérifiez votre email et mot de passe.'
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
