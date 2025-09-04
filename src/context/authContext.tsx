// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'

type AuthContextValue = {
  /** raw JWT (or null if logged out) */
  token: string | null
  /** derived flag (true if token exists) */
  isAuthenticated: boolean
  /** has the provider read localStorage and initialized? */
  ready: boolean
  /** set token and persist to localStorage */
  setToken: (next: string | null) => void
  /** convenience helpers */
  login: (token: string) => void
  logout: () => void
  /** resync from localStorage (useful after storage changes) */
  refreshFromStorage: () => void
}

const STORAGE_KEY = 'authToken'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setTokenState] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  // initialize from localStorage once
  useEffect(() => {
    setTokenState(localStorage.getItem(STORAGE_KEY))
    setReady(true)
  }, [])

  // keep multiple tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setTokenState(e.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setToken = (next: string | null) => {
    setTokenState(next)
    if (next) localStorage.setItem(STORAGE_KEY, next)
    else localStorage.removeItem(STORAGE_KEY)
  }

  const login = (nextToken: string) => {
    setToken(nextToken)
    // (optional) seed user query here if you have it
    // queryClient.setQueryData(['auth','user'], user)
  }

  const logout = () => {
    setToken(null)
    // clear any user-related cache so guards stop seeing stale data
    queryClient.removeQueries({ queryKey: ['auth'] })
  }

  const refreshFromStorage = () => {
    setTokenState(localStorage.getItem(STORAGE_KEY))
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      isAuthenticated: !!token,
      ready,
      setToken,
      login,
      logout,
      refreshFromStorage,
    }),
    [token, ready]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
