import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import FormDatePicker from '@/components/atoms/FormDatePicker/FormDatePicker'
import FormSelect from '@/components/atoms/FormSelect/FormSelect'
import FormTextField from '@/components/atoms/FormTextField/FormTextField'
import FormDialog from '@/components/organisms/FormDialog/FormDialog'
import type { Option } from '@/types/common'
import { DRIVER_STATUSES, type Driver, type DriverInput } from '@/types/models'
import { toOptions } from '@/utils/options'

const statusOptions = toOptions(DRIVER_STATUSES)

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Full name is required.'),
  email: Yup.string().trim().required('Email is required.').email('Enter a valid email address.'),
  phone: Yup.string().trim().required('Phone number is required.').min(6, 'Too short.'),
  licenseNumber: Yup.string().trim().required('License number is required.'),
  licenseExpiry: Yup.string()
    .required('License expiry is required.')
    .test('is-future', 'License expiry must be in the future.', (value) =>
      value ? new Date(value).getTime() > Date.now() : false,
    ),
  status: Yup.string().required('Status is required.'),
  vehicleId: Yup.string().nullable(),
})

const EMPTY_DRIVER: DriverInput = {
  name: '',
  email: '',
  phone: '',
  licenseNumber: '',
  licenseExpiry: '',
  status: 'available',
  vehicleId: null,
}

export interface DriverFormDialogProps {
  open: boolean
  driver: Driver | null
  vehicleOptions: Option[]
  onClose: () => void
  onSave: (values: DriverInput) => void
  saving: boolean
  serverErrors?: Record<string, string>
}

const DriverFormDialog = ({
  open,
  driver,
  vehicleOptions,
  onClose,
  onSave,
  saving,
  serverErrors,
}: DriverFormDialogProps) => {
  const initialValues: DriverInput = driver
    ? {
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        licenseNumber: driver.licenseNumber,
        licenseExpiry: driver.licenseExpiry,
        status: driver.status,
        vehicleId: driver.vehicleId,
      }
    : EMPTY_DRIVER

  return (
    <FormDialog<DriverInput>
      open={open}
      title={driver ? 'Edit driver' : 'Add driver'}
      subtitle={driver ? driver.name : 'Add a driver to the roster.'}
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values) => onSave({ ...values, vehicleId: values.vehicleId || null })}
      onClose={onClose}
      submitting={saving}
      submitLabel={driver ? 'Save changes' : 'Add driver'}
      serverErrors={serverErrors}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="name" label="Full name" autoFocus />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="email" label="Email" type="email" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="phone" label="Phone" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="licenseNumber" label="License number" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormDatePicker name="licenseExpiry" label="License expiry" minDate={new Date()} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormSelect name="status" label="Status" options={statusOptions} />
        </Grid>
        <Grid size={12}>
          <FormSelect
            name="vehicleId"
            label="Assigned vehicle"
            options={vehicleOptions}
            placeholder="No vehicle assigned"
            helperText="Optional — the vehicle this driver is normally paired with."
          />
        </Grid>
      </Grid>
    </FormDialog>
  )
}

export default DriverFormDialog
