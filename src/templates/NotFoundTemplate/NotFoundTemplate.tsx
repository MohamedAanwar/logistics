import { Button, Stack, Typography } from '@mui/material'
import ExploreOffOutlinedIcon from '@mui/icons-material/ExploreOffOutlined'

export interface NotFoundTemplateProps {
  onGoHome: () => void
}

const NotFoundTemplate = ({ onGoHome }: NotFoundTemplateProps) => (
  <Stack
    spacing={2}
    sx={{
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100dvh',
      p: 3,
      textAlign: 'center',
      backgroundColor: 'background.default',
    }}
  >
    <ExploreOffOutlinedIcon sx={{ fontSize: 64, color: 'text.disabled' }} />

    <Typography variant="h1" sx={{ fontSize: '2.5rem' }}>
      404
    </Typography>
    <Typography variant="h3">This page took a wrong turn</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
      The page you are looking for does not exist or has been moved.
    </Typography>

    <Button variant="contained" size="large" onClick={onGoHome} sx={{ mt: 1 }}>
      Back to dashboard
    </Button>
  </Stack>
)

export default NotFoundTemplate
