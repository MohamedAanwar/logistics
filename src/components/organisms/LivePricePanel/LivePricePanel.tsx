import { Chip, Stack } from '@mui/material'
import { useFormikContext } from 'formik'
import { useEffect, useMemo, useRef, useState } from 'react'
import PriceSummary from '@/components/molecules/PriceSummary/PriceSummary'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import useDebounce from '@/hooks/useDebounce'
import useSave from '@/hooks/useSave'
import { tripPricePreviewURL } from '@/hooks/URL'
import type { PriceBreakdown, PricePreviewPayload } from '@/types/models'

interface PricingFields {
  shipmentTypeId: string
  distanceKm: number | ''
  weightKg: number | ''
  priority: string
}

const LivePricePanel = () => {
  const { values } = useFormikContext<PricingFields>()
  const [goSave, setGoSave] = useState(false)

  const payload = useMemo<PricePreviewPayload | null>(() => {
    const distanceKm = Number(values.distanceKm)
    const weightKg = Number(values.weightKg)

    if (!values.shipmentTypeId || !(distanceKm > 0) || !(weightKg > 0)) return null

    return {
      shipmentTypeId: values.shipmentTypeId,
      distanceKm,
      weightKg,
      priority: values.priority === 'express' ? 'express' : 'standard',
    }
  }, [values.shipmentTypeId, values.distanceKm, values.weightKg, values.priority])

  const debouncedKey = useDebounce(JSON.stringify(payload), 500)

  const payloadRef = useRef(payload)
  payloadRef.current = payload

  const { saveState, loading } = useSave<{ data: PriceBreakdown }, PricePreviewPayload | null>({
    url: tripPricePreviewURL,
    goSave,
    setGoSave,
    newObject: payload,
    popup: false,
    navigateAfter: false,
  })

  useEffect(() => {
    if (payloadRef.current) setGoSave(true)
  }, [debouncedKey])

  const price = payload ? (saveState.dataRes?.data?.data ?? null) : null

  return (
    <SectionCard
      title="Price preview"
      subtitle="Quoted live by the pricing API"
      action={
        loading ? (
          <Chip label="Updating…" size="small" color="info" variant="outlined" />
        ) : price ? (
          <Chip label="Live" size="small" color="success" variant="outlined" />
        ) : null
      }
    >
      <Stack>
        <PriceSummary price={price} loading={loading} />
      </Stack>
    </SectionCard>
  )
}

export default LivePricePanel
