'use client'
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type User = {
  user_id: string
  identifier: string
  auth_type: string
}

type AuthContextType = {
  user: User | null
  token: string | null
  login: (userData: User, token: string) => void
  logout: () => void
  isAuthenticated: boolean
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load auth from localStorage on mount
    const savedUser = localStorage.getItem('dhruva_user')
    const savedToken = localStorage.getItem('dhruva_token')
    
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser))
        setToken(savedToken)
      } catch (e) {
        console.error('Failed to parse saved user', e)
        localStorage.removeItem('dhruva_user')
        localStorage.removeItem('dhruva_token')
      }
    }
    setLoading(false)
  }, [])

  const login = (userData: User, authToken: string) => {
    setUser(userData)
    setToken(authToken)
    localStorage.setItem('dhruva_user', JSON.stringify(userData))
    localStorage.setItem('dhruva_token', authToken)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('dhruva_user')
    localStorage.removeItem('dhruva_token')
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      logout, 
      isAuthenticated: !!user, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
