import { Box, Button, Divider, Stack, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DetailItem from '@/components/atoms/DetailItem/DetailItem'
import EmptyState from '@/components/atoms/EmptyState/EmptyState'
import ErrorState from '@/components/atoms/ErrorState/ErrorState'
import StatusChip from '@/components/atoms/StatusChip/StatusChip'
import PageSkeleton from '@/components/molecules/PageSkeleton/PageSkeleton'
import PriceSummary from '@/components/molecules/PriceSummary/PriceSummary'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import { formatDateTime, formatNumber, humanise } from '@/utils/format'
import type { TripDetail } from '@/types/models'

export interface TripDetailsTemplateProps {
  trip: TripDetail | null
  loading: boolean
  error: unknown
  onRetry: () => void
  onBack: () => void
  onEdit: () => void
}

const TripDetailsTemplate = ({
  trip,
  loading,
  error,
  onRetry,
  onBack,
  onEdit,
}: TripDetailsTemplateProps) => {
  if (error) {
    return <ErrorState error={error} title="Could not load this trip" onRetry={onRetry} />
  }

  if (loading) {
    return <PageSkeleton variant="detail" />
  }

  if (!trip) {
    return (
      <EmptyState
        title="Trip not found"
        description="It may have been deleted."
        action={
          <Button variant="contained" onClick={onBack}>
            Back to trips
          </Button>
        }
      />
    )
  }

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button startIcon={<ArrowBackIcon />} onClick={onBack} color="inherit">
            Back
          </Button>

          <Box>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <Typography variant="h1">{trip.reference}</Typography>
              <StatusChip status={trip.status} />
              {trip.priority === 'express' && <StatusChip status="express" />}
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {trip.origin} → {trip.destination}
            </Typography>
          </Box>
        </Stack>

        <Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={onEdit}>
          Edit trip
        </Button>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Route & load">
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <DetailItem label="Origin" value={trip.origin} />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <DetailItem label="Destination" value={trip.destination} />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <DetailItem label="Distance" value={`${formatNumber(trip.distanceKm)} km`} />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <DetailItem label="Weight" value={`${formatNumber(trip.weightKg)} kg`} />
                </Grid>

                <Grid size={12}>
                  <Divider />
                </Grid>

                <Grid size={{ xs: 6, sm: 3 }}>
                  <DetailItem label="Priority" value={humanise(trip.priority)} />
                </Grid>
                <Grid size={{ xs: 6, sm: 4 }}>
                  <DetailItem label="Scheduled" value={formatDateTime(trip.scheduledAt)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 5 }}>
                  <DetailItem label="Created" value={formatDateTime(trip.createdAt)} />
                </Grid>

                {trip.notes && (
                  <Grid size={12}>
                    <DetailItem label="Notes" value={trip.notes} />
                  </Grid>
                )}
              </Grid>
            </SectionCard>

            <SectionCard title="Assignment">
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem label="Client" value={trip.client?.name ?? '—'} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem
                    label="Shipment type"
                    value={trip.shipmentType?.name ?? '—'}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem
                    label="Driver"
                    value={
                      trip.driver ? `${trip.driver.name} · ${trip.driver.phone}` : '—'
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem
                    label="Vehicle"
                    value={
                      trip.vehicle
                        ? `${trip.vehicle.plateNumber} · ${trip.vehicle.make} ${trip.vehicle.model}`
                        : '—'
                    }
                  />
                </Grid>
              </Grid>
            </SectionCard>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <SectionCard title="Price breakdown" subtitle="As charged when the trip was saved">
            <PriceSummary price={trip.price} />
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  )
}

export default TripDetailsTemplate
