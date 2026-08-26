import React, { createContext, useContext, useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { AuthUser } from '@/types/crm'

interface AuthContextType {
  user: AuthUser | null
  token: string | null
  isValid: boolean
  isLoading: boolean
  login: (email: string, pass: string) => Promise<void>
  logout: () => void
  requestPasswordReset: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(
    pb.authStore.record ? (pb.authStore.record as unknown as AuthUser) : null,
  )
  const [token, setToken] = useState<string | null>(pb.authStore.token || null)
  const [isValid, setIsValid] = useState<boolean>(pb.authStore.isValid)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    // Sync initial state
    setUser(pb.authStore.record ? (pb.authStore.record as unknown as AuthUser) : null)
    setToken(pb.authStore.token || null)
    setIsValid(pb.authStore.isValid)
    setIsLoading(false)

    // Subscribe to auth store changes
    const unsubscribe = pb.authStore.onChange((tok, rec) => {
      setToken(tok || null)
      setUser(rec ? (rec as unknown as AuthUser) : null)
      setIsValid(pb.authStore.isValid)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const login = async (email: string, pass: string) => {
    const authData = await pb.collection('users').authWithPassword(email, pass)
    setUser(authData.record as unknown as AuthUser)
    setToken(authData.token)
    setIsValid(true)
  }

  const logout = () => {
    pb.authStore.clear()
    setUser(null)
    setToken(null)
    setIsValid(false)
  }

  const requestPasswordReset = async (email: string) => {
    await pb.collection('users').requestPasswordReset(email)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isValid,
        isLoading,
        login,
        logout,
        requestPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
