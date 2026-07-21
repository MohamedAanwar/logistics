import { FormControlLabel, FormHelperText, Stack, Switch } from '@mui/material'
import { useField } from 'formik'

export interface FormSwitchProps {
  name: string
  label: string
  helperText?: string
}

const FormSwitch = ({ name, label, helperText }: FormSwitchProps) => {
  const [field, meta] = useField(name)
  const showError = Boolean(meta.touched && meta.error)

  return (
    <Stack>
      <FormControlLabel
        control={<Switch {...field} checked={Boolean(field.value)} />}
        label={label}
        slotProps={{ typography: { sx: { fontSize: 14 } } }}
      />

      {(showError || helperText) && (
        <FormHelperText error={showError} sx={{ mx: 0 }}>
          {showError ? meta.error : helperText}
        </FormHelperText>
      )}
    </Stack>
  )
}

export default FormSwitch
