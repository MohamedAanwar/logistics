import { MenuItem, TextField, Typography, type TextFieldProps } from '@mui/material'
import { useField } from 'formik'
import type { Option } from '@/types/common'

export type FormSelectProps = Omit<TextFieldProps, 'name' | 'select' | 'error' | 'value'> & {
  name: string
  options: Option[]
  placeholder?: string
}

const FormSelect = ({
  name,
  options,
  placeholder,
  helperText,
  slotProps,
  ...props
}: FormSelectProps) => {
  const [field, meta] = useField(name)
  const showError = Boolean(meta.touched && meta.error)

  return (
    <TextField
      select
      {...field}
      value={field.value ?? ''}
      error={showError}
      helperText={showError ? meta.error : helperText}
      slotProps={{
        ...slotProps,
        inputLabel: {
          ...(placeholder ? { shrink: true } : {}),
          ...slotProps?.inputLabel,
        },
        select: {
          displayEmpty: Boolean(placeholder),
          renderValue: placeholder
            ? (selected) => {
                const current = options.find((option) => option.id === selected)
                if (current) return current.label

                return (
                  <Typography component="span" variant="body2" color="text.disabled">
                    {placeholder}
                  </Typography>
                )
              }
            : undefined,
          ...slotProps?.select,
        },
      }}
      {...props}
    >
      {options.map((option) => (
        <MenuItem key={option.id} value={option.id}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default FormSelect
