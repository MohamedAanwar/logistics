import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import FormSelect from '@/components/atoms/FormSelect/FormSelect'
import FormTextField from '@/components/atoms/FormTextField/FormTextField'
import FormDialog from '@/components/organisms/FormDialog/FormDialog'
import {
  VEHICLE_STATUSES,
  VEHICLE_TYPES,
  type Vehicle,
  type VehicleInput,
} from '@/types/models'
import { toOptions } from '@/utils/options'

const typeOptions = toOptions(VEHICLE_TYPES)
const statusOptions = toOptions(VEHICLE_STATUSES)

const MAX_YEAR = new Date().getFullYear() + 1

const validationSchema = Yup.object({
  plateNumber: Yup.string().trim().required('Plate number is required.'),
  make: Yup.string().trim().required('Make is required.'),
  model: Yup.string().trim().required('Model is required.'),
  year: Yup.number()
    .typeError('Year must be a number.')
    .required('Year is required.')
    .min(1990, 'Must be 1990 or later.')
    .max(MAX_YEAR, `Cannot be later than ${MAX_YEAR}.`),
  type: Yup.string().required('Body type is required.'),
  capacityKg: Yup.number()
    .typeError('Capacity must be a number.')
    .required('Capacity is required.')
    .positive('Capacity must be greater than zero.'),
  odometerKm: Yup.number()
    .typeError('Odometer must be a number.')
    .min(0, 'Odometer cannot be negative.')
    .required('Odometer is required.'),
  status: Yup.string().required('Status is required.'),
})

const EMPTY_VEHICLE: VehicleInput = {
  plateNumber: '',
  make: '',
  model: '',
  year: new Date().getFullYear(),
  type: 'truck',
  capacityKg: 0,
  odometerKm: 0,
  status: 'available',
}

export interface VehicleFormDialogProps {
  open: boolean
  vehicle: Vehicle | null
  onClose: () => void
  onSave: (values: VehicleInput) => void
  saving: boolean
  serverErrors?: Record<string, string>
}

const VehicleFormDialog = ({
  open,
  vehicle,
  onClose,
  onSave,
  saving,
  serverErrors,
}: VehicleFormDialogProps) => {
  const initialValues: VehicleInput = vehicle
    ? {
        plateNumber: vehicle.plateNumber,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        type: vehicle.type,
        capacityKg: vehicle.capacityKg,
        odometerKm: vehicle.odometerKm,
        status: vehicle.status,
      }
    : EMPTY_VEHICLE

  return (
    <FormDialog<VehicleInput>
      open={open}
      title={vehicle ? 'Edit vehicle' : 'Add vehicle'}
      subtitle={vehicle ? vehicle.plateNumber : 'Register a vehicle in the fleet.'}
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={onSave}
      onClose={onClose}
      submitting={saving}
      submitLabel={vehicle ? 'Save changes' : 'Add vehicle'}
      serverErrors={serverErrors}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="plateNumber" label="Plate number" autoFocus />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormSelect name="type" label="Body type" options={typeOptions} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="make" label="Make" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="model" label="Model" />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormTextField name="year" label="Year" type="number" numeric />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormTextField name="capacityKg" label="Capacity (kg)" type="number" numeric />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormTextField name="odometerKm" label="Odometer (km)" type="number" numeric />
        </Grid>
        <Grid size={12}>
          <FormSelect name="status" label="Status" options={statusOptions} />
        </Grid>
      </Grid>
    </FormDialog>
  )
}

export default VehicleFormDialog
