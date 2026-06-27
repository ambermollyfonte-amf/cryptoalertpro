import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import Cookies from 'js-cookie'

interface User {
  id: string
  email: string
  name?: string
}

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const TOKEN_KEY = 'auth_token'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const token = Cookies.get(TOKEN_KEY)
    if (!token) return null
    try {
      const payload = JSON.parse(atob(token.split('.')[1] ?? ''))
      return {
        id: payload.sub ?? payload.id,
        email: payload.email,
        name: payload.name,
      }
    } catch {
      Cookies.remove(TOKEN_KEY)
      return null
    }
  })

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message ?? 'Login failed')
    }
    const { token, user: authUser } = await response.json()
    Cookies.set(TOKEN_KEY, token, { expires: 7 })
    setUser(authUser)
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message ?? 'Registration failed')
    }
    const { token, user: authUser } = await response.json()
    Cookies.set(TOKEN_KEY, token, { expires: 7 })
    setUser(authUser)
  }, [])

  const logout = useCallback(() => {
    Cookies.remove(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
