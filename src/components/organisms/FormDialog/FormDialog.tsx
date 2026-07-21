import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { Form, Formik, type FormikHelpers } from 'formik'
import type { ReactNode } from 'react'
import ServerErrors from '@/components/atoms/ServerErrors/ServerErrors'
import type { Schema } from 'yup'

export interface FormDialogProps<TValues extends object> {
  open: boolean
  title: string
  subtitle?: string
  initialValues: TValues
  validationSchema: Schema
  onSubmit: (values: TValues, helpers: FormikHelpers<TValues>) => void
  onClose: () => void
  submitting?: boolean
  submitLabel?: string
  serverErrors?: Record<string, string>
  maxWidth?: 'xs' | 'sm' | 'md'
  children: ReactNode
}

function FormDialog<TValues extends object>({
  open,
  title,
  subtitle,
  initialValues,
  validationSchema,
  onSubmit,
  onClose,
  submitting = false,
  submitLabel = 'Save',
  serverErrors,
  maxWidth = 'sm',
  children,
}: FormDialogProps<TValues>) {
  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth={maxWidth}
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 3 } } }}
    >
      <Formik<TValues>
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={onSubmit}
        enableReinitialize
      >
        <Form noValidate>
          <ServerErrors errors={serverErrors} />

          <DialogTitle sx={{ pb: 1 }}>
            <Stack
              direction="row"
              sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
            >
              <Stack>
                <Typography variant="h2">{title}</Typography>
                {subtitle && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {subtitle}
                  </Typography>
                )}
              </Stack>

              <IconButton onClick={onClose} disabled={submitting} size="small" aria-label="Close">
                <CloseIcon fontSize="small" />
              </IconButton>
            </Stack>
          </DialogTitle>

          <DialogContent dividers sx={{ py: 2.5 }}>
            {children}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={onClose} disabled={submitting} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" loading={submitting}>
              {submitLabel}
            </Button>
          </DialogActions>
        </Form>
      </Formik>
    </Dialog>
  )
}

export default FormDialog
