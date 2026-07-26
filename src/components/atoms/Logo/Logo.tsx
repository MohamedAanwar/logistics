import { Box, useTheme } from '@mui/material'
import markUrl from '@/Assets/logo-mark.png'
import wordmarkUrl from '@/Assets/logo-wordmark.png'
import wordmarkInverseUrl from '@/Assets/logo-wordmark-inverse.png'

export interface LogoProps {
  compact?: boolean
  inverse?: boolean
  height?: number
}

const Logo = ({ compact = false, inverse, height = 34 }: LogoProps) => {
  const theme = useTheme()
  const onDark = inverse ?? theme.palette.mode === 'dark'

  if (compact) {
    return (
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: '12px',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: 'primary.main',
        }}
      >
        <Box
          component="img"
          src={markUrl}
          alt="Salford Logistic"
          sx={{ width: 22, filter: 'brightness(0) invert(1)' }}
        />
      </Box>
    )
  }

  return (
    <Box
      component="img"
      src={onDark ? wordmarkInverseUrl : wordmarkUrl}
      alt="Salford Logistic"
      sx={{ height, width: 'auto', display: 'block' }}
    />
  )
}

export default Logo
