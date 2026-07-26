import { createContext, useContext } from 'react'
import type { User } from '@/types/models'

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

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>')
  }
  return context
}
