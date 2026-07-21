import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import { useField } from 'formik'

export interface FormDatePickerProps {
  name: string
  label: string
  withTime?: boolean
  minDate?: Date
  disabled?: boolean
}

const FormDatePicker = ({
  name,
  label,
  withTime = false,
  minDate,
  disabled = false,
}: FormDatePickerProps) => {
  const [field, meta, helpers] = useField<string>(name)
  const showError = Boolean(meta.touched && meta.error)
  const Picker = withTime ? DateTimePicker : DatePicker

  return (
    <Picker
      label={label}
      disabled={disabled}
      minDate={minDate}
      value={field.value ? new Date(field.value) : null}
      onChange={(date) =>
        helpers.setValue(date && !Number.isNaN(date.getTime()) ? date.toISOString() : '')
      }
      slotProps={{
        textField: {
          fullWidth: true,
          size: 'small',
          onBlur: () => helpers.setTouched(true),
          error: showError,
          helperText: showError ? meta.error : undefined,
        },
      }}
    />
  )
}

export default FormDatePicker
