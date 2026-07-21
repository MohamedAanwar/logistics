import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import useSave from '@/hooks/useSave'
import { loginURL } from '@/hooks/URL'
import { DEMO_CREDENTIALS } from '@/utils/constants'
import LoginTemplate, { type LoginFormValues } from '@/templates/LoginTemplate/LoginTemplate'
import type { User } from '@/types/models'

interface LoginResponse {
  data: { token: string; user: User }
}

const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [credentials, setCredentials] = useState<LoginFormValues | null>(null)
  const [goSave, setGoSave] = useState(false)

  const redirectPath = new URLSearchParams(location.search).get('redirect') || '/'

  const { loading } = useSave<LoginResponse, LoginFormValues | null>({
    url: loginURL,
    goSave,
    setGoSave,
    newObject: credentials,
    navigateAfter: false,
    onSuccess: (response) => {
      const session = response.data?.data
      if (!session?.token) return

      login(session)
      navigate(redirectPath, { replace: true })
    },
  })

  const handleSubmit = (values: LoginFormValues) => {
    setCredentials(values)
    setGoSave(true)
  }

  return (
    <LoginTemplate onSubmit={handleSubmit} loading={loading} demoCredentials={DEMO_CREDENTIALS} />
  )
}

export default LoginPage
