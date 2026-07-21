import { useNavigate } from 'react-router-dom'
import NotFoundTemplate from '@/templates/NotFoundTemplate/NotFoundTemplate'

const NotFoundPage = () => {
  const navigate = useNavigate()

  return <NotFoundTemplate onGoHome={() => navigate('/')} />
}

export default NotFoundPage
