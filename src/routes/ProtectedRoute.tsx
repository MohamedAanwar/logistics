import { Box } from '@mui/material'
import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import PageSkeleton from '@/components/molecules/PageSkeleton/PageSkeleton'
import { useAuth } from '@/context/AuthContext'

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageSkeleton variant="shell" />
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }

  return <Box sx={{ display: 'contents' }}>{children}</Box>
}

export default ProtectedRoute
