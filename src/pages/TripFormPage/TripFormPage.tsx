import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useFetchWhen from '@/hooks/useFetchWhen'
import useOptions from '@/hooks/useOptions'
import useSave from '@/hooks/useSave'
import { getFieldErrors } from '@/hooks/apiError'
import { tripURL, tripsURL } from '@/hooks/URL'
import TripFormTemplate from '@/templates/TripFormTemplate/TripFormTemplate'
import { EMPTY_TRIP, type TripFormValues } from '@/templates/TripFormTemplate/tripFormValues'
import type { TripDetail } from '@/types/models'

function toFormValues(trip: TripDetail): TripFormValues {
  return {
    clientId: trip.clientId,
    driverId: trip.driverId,
    vehicleId: trip.vehicleId,
    shipmentTypeId: trip.shipmentTypeId,
    origin: trip.origin,
    destination: trip.destination,
    distanceKm: trip.distanceKm,
    weightKg: trip.weightKg,
    priority: trip.priority,
    scheduledAt: trip.scheduledAt,
    status: trip.status,
    notes: trip.notes,
  }
}

const TripFormPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const { options, loading: optionsLoading } = useOptions()

  const {
    data: tripResponse,
    loading: tripLoading,
    error,
    refetch,
  } = useFetchWhen<{ data: TripDetail }>(id ? tripURL(id) : null, isEdit)

  const [payload, setPayload] = useState<TripFormValues | null>(null)
  const [goSave, setGoSave] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const { loading: saving } = useSave<unknown, TripFormValues | null>({
    url: id ? tripURL(id) : tripsURL,
    method: isEdit ? 'put' : 'post',
    goSave,
    setGoSave,
    newObject: payload,
    navigateAfter: '/trips',
    onError: (requestError) => setFieldErrors(getFieldErrors(requestError)),
  })

  const trip = tripResponse?.data ?? null

  return (
    <TripFormTemplate
      initialValues={trip ? toFormValues(trip) : EMPTY_TRIP}
      options={options}
      isEdit={isEdit}
      loading={(isEdit && tripLoading) || optionsLoading}
      error={error}
      onRetry={refetch}
      onSubmit={(values) => {
        setFieldErrors({})
        setPayload(values)
        setGoSave(true)
      }}
      onCancel={() => navigate('/trips')}
      saving={saving}
      serverErrors={fieldErrors}
    />
  )
}

export default TripFormPage
