import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import FormSelect from '@/components/atoms/FormSelect/FormSelect'
import FormTextField from '@/components/atoms/FormTextField/FormTextField'
import FormDialog from '@/components/organisms/FormDialog/FormDialog'
import { CLIENT_STATUSES, type Client, type ClientInput } from '@/types/models'
import { toOptions } from '@/utils/options'

const statusOptions = toOptions(CLIENT_STATUSES)

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Company name is required.').max(120, 'Too long.'),
  contactPerson: Yup.string().trim().required('Contact person is required.'),
  email: Yup.string().trim().required('Email is required.').email('Enter a valid email address.'),
  phone: Yup.string().trim().required('Phone number is required.').min(6, 'Too short.'),
  address: Yup.string().trim().required('Address is required.'),
  city: Yup.string().trim().required('City is required.'),
  status: Yup.string().required('Status is required.'),
})

const EMPTY_CLIENT: ClientInput = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  status: 'active',
}

export interface ClientFormDialogProps {
  open: boolean
  client: Client | null
  onClose: () => void
  onSave: (values: ClientInput) => void
  saving: boolean
  serverErrors?: Record<string, string>
}

const ClientFormDialog = ({
  open,
  client,
  onClose,
  onSave,
  saving,
  serverErrors,
}: ClientFormDialogProps) => {
  const initialValues: ClientInput = client
    ? {
        name: client.name,
        contactPerson: client.contactPerson,
        email: client.email,
        phone: client.phone,
        address: client.address,
        city: client.city,
        status: client.status,
      }
    : EMPTY_CLIENT

  return (
    <FormDialog<ClientInput>
      open={open}
      title={client ? 'Edit client' : 'Add client'}
      subtitle={client ? client.name : 'Create a new client account.'}
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={onSave}
      onClose={onClose}
      submitting={saving}
      submitLabel={client ? 'Save changes' : 'Create client'}
      serverErrors={serverErrors}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="name" label="Company name" autoFocus />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="contactPerson" label="Contact person" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="email" label="Email" type="email" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="phone" label="Phone" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormTextField name="city" label="City" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormSelect name="status" label="Status" options={statusOptions} />
        </Grid>
        <Grid size={12}>
          <FormTextField name="address" label="Address" multiline minRows={2} />
        </Grid>
      </Grid>
    </FormDialog>
  )
}

export default ClientFormDialog
