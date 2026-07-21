import { Button, Stack, Typography } from '@mui/material'
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined'
import RefreshIcon from '@mui/icons-material/Refresh'
import { getErrorMessage } from '@/hooks/apiError'

export interface ErrorStateProps {
  error: unknown
  title?: string
  onRetry?: () => void
}

const ErrorState = ({ error, title = 'Could not load this data', onRetry }: ErrorStateProps) => (
  <Stack spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'center', py: 6, px: 3 }}>
    <ErrorOutlinedIcon color="error" sx={{ fontSize: 48 }} />

    <Typography variant="h3">{title}</Typography>

    <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 460 }}>
      {getErrorMessage(error)}
    </Typography>

    {onRetry && (
      <Button variant="outlined" startIcon={<RefreshIcon />} onClick={onRetry} sx={{ mt: 1 }}>
        Try again
      </Button>
    )}
  </Stack>
)

export default ErrorState
