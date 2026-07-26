import { Box, Button, Card, Stack, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Form, Formik } from 'formik'
import { useMemo } from 'react'
import * as Yup from 'yup'
import ErrorState from '@/components/atoms/ErrorState/ErrorState'
import ServerErrors from '@/components/atoms/ServerErrors/ServerErrors'
import FormDatePicker from '@/components/atoms/FormDatePicker/FormDatePicker'
import FormSelect from '@/components/atoms/FormSelect/FormSelect'
import FormTextField from '@/components/atoms/FormTextField/FormTextField'
import PageSkeleton from '@/components/molecules/PageSkeleton/PageSkeleton'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import LivePricePanel from '@/components/organisms/LivePricePanel/LivePricePanel'
import type { LookupOptions } from '@/hooks/useOptions'
import { TRIP_PRIORITIES, TRIP_STATUSES } from '@/types/models'
import type { TripFormValues } from './tripFormValues'
import { toOptions } from '@/utils/options'

const priorityOptions = toOptions(TRIP_PRIORITIES)
const statusOptions = toOptions(TRIP_STATUSES)

function buildValidationSchema(options: LookupOptions) {
  return Yup.object({
    clientId: Yup.string().required('Select a client.'),
    driverId: Yup.string().required('Select a driver.'),
    vehicleId: Yup.string()
      .required('Select a vehicle.')
      .test(
        'refrigeration',
        'This shipment type requires a refrigerated vehicle.',
        function (value) {
          const shipmentType = options.shipmentTypes.find(
            (type) => type.id === this.parent.shipmentTypeId,
          )
          if (!shipmentType?.requiresRefrigeration) return true

          const vehicle = options.vehicles.find((entry) => entry.id === value)
          return !vehicle || vehicle.type === 'refrigerated'
        },
      ),
    shipmentTypeId: Yup.string().required('Select a shipment type.'),
    origin: Yup.string().trim().required('Origin is required.'),
    destination: Yup.string()
      .trim()
      .required('Destination is required.')
      .test('different', 'Destination must differ from the origin.', function (value) {
        return value?.trim() !== String(this.parent.origin ?? '').trim()
      }),
    distanceKm: Yup.number()
      .typeError('Distance must be a number.')
      .required('Distance is required.')
      .positive('Distance must be greater than zero.'),
    weightKg: Yup.number()
      .typeError('Weight must be a number.')
      .required('Weight is required.')
      .positive('Weight must be greater than zero.')
      .test('capacity', 'Exceeds the selected vehicle capacity.', function (value) {
        const vehicle = options.vehicles.find((entry) => entry.id === this.parent.vehicleId)
        return !vehicle || !value || value <= vehicle.capacityKg
      }),
    priority: Yup.string().required('Priority is required.'),
    scheduledAt: Yup.string().required('Schedule date is required.'),
    status: Yup.string().required('Status is required.'),
    notes: Yup.string().max(500, 'Keep notes under 500 characters.'),
  })
}

export interface TripFormTemplateProps {
  initialValues: TripFormValues
  options: LookupOptions
  isEdit: boolean
  loading: boolean
  error: unknown
  onRetry: () => void
  onSubmit: (values: TripFormValues) => void
  onCancel: () => void
  saving: boolean
  serverErrors?: Record<string, string>
}

const TripFormTemplate = ({
  initialValues,
  options,
  isEdit,
  loading,
  error,
  onRetry,
  onSubmit,
  onCancel,
  saving,
  serverErrors,
}: TripFormTemplateProps) => {
  const validationSchema = useMemo(() => buildValidationSchema(options), [options])

  if (error) {
    return <ErrorState error={error} title="Could not load this trip" onRetry={onRetry} />
  }

  if (loading) {
    return <PageSkeleton variant="form" />
  }

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={onCancel} color="inherit">
          Back
        </Button>
        <Box>
          <Typography variant="h1">{isEdit ? 'Edit trip' : 'Create trip'}</Typography>
          <Typography variant="body2" color="text.secondary">
            The price updates as you fill the form.
          </Typography>
        </Box>
      </Stack>

      <Formik<TripFormValues>
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={onSubmit}
        enableReinitialize
      >
        <Form noValidate>
          <ServerErrors errors={serverErrors} />

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Stack spacing={2.5}>
                <SectionCard title="Assignment" subtitle="Who is moving this shipment">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelect
                        name="clientId"
                        label="Client"
                        options={options.clients}
                        placeholder="Select a client"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelect
                        name="shipmentTypeId"
                        label="Shipment type"
                        options={options.shipmentTypes}
                        placeholder="Select a shipment type"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelect
                        name="driverId"
                        label="Driver"
                        options={options.drivers}
                        placeholder="Select a driver"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelect
                        name="vehicleId"
                        label="Vehicle"
                        options={options.vehicles}
                        placeholder="Select a vehicle"
                      />
                    </Grid>
                  </Grid>
                </SectionCard>

                <SectionCard title="Route & load" subtitle="These figures drive the price">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField name="origin" label="Origin" />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField name="destination" label="Destination" />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField
                        name="distanceKm"
                        label="Distance (km)"
                        type="number"
                        numeric
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField name="weightKg" label="Weight (kg)" type="number" numeric />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelect name="priority" label="Priority" options={priorityOptions} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormDatePicker name="scheduledAt" label="Scheduled for" withTime />
                    </Grid>
                  </Grid>
                </SectionCard>

                <SectionCard title="Status & notes">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelect name="status" label="Status" options={statusOptions} />
                    </Grid>
                    <Grid size={12}>
                      <FormTextField
                        name="notes"
                        label="Notes"
                        multiline
                        minRows={3}
                        placeholder="Handling instructions, gate codes, contact on site…"
                      />
                    </Grid>
                  </Grid>
                </SectionCard>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              {}
              <Box sx={{ position: { lg: 'sticky' }, top: 0 }}>
                <Stack spacing={2.5}>
                  <LivePricePanel />

                  <Card sx={{ p: 2 }}>
                    <Stack spacing={1.25}>
                      <Button type="submit" variant="contained" size="large" loading={saving}>
                        {isEdit ? 'Save changes' : 'Create trip'}
                      </Button>
                      <Button onClick={onCancel} color="inherit" disabled={saving}>
                        Cancel
                      </Button>
                    </Stack>
                  </Card>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </Form>
      </Formik>
    </Stack>
  )
}

export default TripFormTemplate
