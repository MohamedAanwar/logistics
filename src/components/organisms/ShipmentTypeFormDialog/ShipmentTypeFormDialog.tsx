import { InputAdornment } from '@mui/material'
import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import FormSwitch from '@/components/atoms/FormSwitch/FormSwitch'
import FormTextField from '@/components/atoms/FormTextField/FormTextField'
import FormDialog from '@/components/organisms/FormDialog/FormDialog'
import type { ShipmentType, ShipmentTypeInput } from '@/types/models'

const rate = (label: string) =>
  Yup.number()
    .typeError(`${label} must be a number.`)
    .required(`${label} is required.`)
    .min(0, `${label} cannot be negative.`)

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Name is required.').max(80, 'Too long.'),
  description: Yup.string().trim().max(240, 'Keep it under 240 characters.'),
  basePrice: rate('Base price'),
  pricePerKm: rate('Price per km'),
  pricePerKg: rate('Price per kg'),
  requiresRefrigeration: Yup.boolean(),
  active: Yup.boolean(),
})

const EMPTY_SHIPMENT_TYPE: ShipmentTypeInput = {
  name: '',
  description: '',
  basePrice: 0,
  pricePerKm: 0,
  pricePerKg: 0,
  requiresRefrigeration: false,
  active: true,
}

export interface ShipmentTypeFormDialogProps {
  open: boolean
  shipmentType: ShipmentType | null
  onClose: () => void
  onSave: (values: ShipmentTypeInput) => void
  saving: boolean
  serverErrors?: Record<string, string>
}

const money = {
  input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
}

const ShipmentTypeFormDialog = ({
  open,
  shipmentType,
  onClose,
  onSave,
  saving,
  serverErrors,
}: ShipmentTypeFormDialogProps) => {
  const initialValues: ShipmentTypeInput = shipmentType
    ? {
        name: shipmentType.name,
        description: shipmentType.description,
        basePrice: shipmentType.basePrice,
        pricePerKm: shipmentType.pricePerKm,
        pricePerKg: shipmentType.pricePerKg,
        requiresRefrigeration: shipmentType.requiresRefrigeration,
        active: shipmentType.active,
      }
    : EMPTY_SHIPMENT_TYPE

  return (
    <FormDialog<ShipmentTypeInput>
      open={open}
      title={shipmentType ? 'Edit shipment type' : 'Add shipment type'}
      subtitle="These rates drive every trip price quoted for this type."
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={onSave}
      onClose={onClose}
      submitting={saving}
      submitLabel={shipmentType ? 'Save changes' : 'Add shipment type'}
      serverErrors={serverErrors}
    >
      <Grid container spacing={2}>
        <Grid size={12}>
          <FormTextField name="name" label="Name" autoFocus />
        </Grid>
        <Grid size={12}>
          <FormTextField name="description" label="Description" multiline minRows={2} />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <FormTextField
            name="basePrice"
            label="Base price"
            type="number"
            numeric
            slotProps={money}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormTextField
            name="pricePerKm"
            label="Per km"
            type="number"
            numeric
            slotProps={money}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormTextField
            name="pricePerKg"
            label="Per kg"
            type="number"
            numeric
            slotProps={money}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <FormSwitch
            name="requiresRefrigeration"
            label="Requires refrigeration"
            helperText="Restricts booking to refrigerated vehicles."
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormSwitch
            name="active"
            label="Available for booking"
            helperText="Inactive types cannot be selected on new trips."
          />
        </Grid>
      </Grid>
    </FormDialog>
  )
}

export default ShipmentTypeFormDialog
