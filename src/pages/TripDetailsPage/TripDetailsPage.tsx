import { useNavigate, useParams } from 'react-router-dom'
import useFetch from '@/hooks/useFetch'
import { tripURL } from '@/hooks/URL'
import TripDetailsTemplate from '@/templates/TripDetailsTemplate/TripDetailsTemplate'
import type { TripDetail } from '@/types/models'

const TripDetailsPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, loading, error, refetch } = useFetch<{ data: TripDetail }>(id ? tripURL(id) : null)

  return (
    <TripDetailsTemplate
      trip={data?.data ?? null}
      loading={loading}
      error={error}
      onRetry={refetch}
      onBack={() => navigate('/trips')}
      onEdit={() => navigate(`/trips/${id}/edit`)}
    />
  )
}

export default TripDetailsPage
