import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'
import { logoutURL } from '../hooks/URL'
import type { User } from '@/types/models'
import { clearSession, getStoredUser, getToken, saveSession } from './session'

export interface AuthResponse {
  token: string
  user: User
}

export interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (authResponse: AuthResponse) => void
  logout: (expired?: boolean) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = getToken()
    const storedUser = getStoredUser()

    if (token && storedUser) {
      setUser(storedUser)
    } else if (token || storedUser) {
      clearSession()
    }

    setLoading(false)
  }, [])

  const login = useCallback((authResponse: AuthResponse) => {
    saveSession(authResponse.token, authResponse.user)
    setUser(authResponse.user)
  }, [])

  const logout = useCallback(
    (expired = false) => {
      if (!expired && getToken()) {
        void axios.post(logoutURL).catch(() => undefined)
      }

      clearSession()
      setUser(null)

      if (expired) {
        toast.error('Your session has expired. Please sign in again.', {
          toastId: 'session-expired-toast',
          position: 'top-right',
          autoClose: 5000,
          theme: 'colored',
        })
      }

      navigate('/login', { replace: true })
    },
    [navigate],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextValue => {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>')
  }
  return context
}
