import { Box, Stack, Typography } from '@mui/material'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'

export interface LogoProps {
  compact?: boolean
}

const Logo = ({ compact = false }: LogoProps) => (
  <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '12px',
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        background: (theme) =>
          `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
      }}
    >
      <LocalShippingRoundedIcon sx={{ fontSize: 22 }} />
    </Box>

    {!compact && (
      <Typography variant="h2" sx={{ color: 'secondary.main', letterSpacing: '-0.02em' }}>
        LogiFlow
      </Typography>
    )}
  </Stack>
)

export default Logo
