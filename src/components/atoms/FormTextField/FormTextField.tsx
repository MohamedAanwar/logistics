import { TextField, type TextFieldProps } from '@mui/material'
import { useField } from 'formik'

export type FormTextFieldProps = Omit<TextFieldProps, 'name' | 'error' | 'value'> & {
  name: string
  numeric?: boolean
}

const FormTextField = ({
  name,
  numeric = false,
  helperText,
  placeholder,
  slotProps,
  ...props
}: FormTextFieldProps) => {
  const [field, meta] = useField(name)

  const showError = Boolean(meta.touched && meta.error)

  return (
    <TextField
      {...field}
      value={field.value ?? ''}
      onChange={(event) => {
        const { value } = event.target
        field.onChange({
          target: { name, value: numeric ? (value === '' ? '' : Number(value)) : value },
        })
      }}
      placeholder={placeholder}
      error={showError}
      helperText={showError ? meta.error : helperText}
      slotProps={{
        ...slotProps,
        inputLabel: {
          ...(placeholder ? { shrink: true } : {}),
          ...slotProps?.inputLabel,
        },
      }}
      {...props}
    />
  )
}

export default FormTextField
