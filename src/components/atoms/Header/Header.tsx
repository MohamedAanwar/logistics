import { Box, Skeleton, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

export interface HeaderProps {
  title: string
  subtitle?: string
  isLoading?: boolean
  action?: ReactNode
}

const Header = ({ title, subtitle, isLoading = false, action }: HeaderProps) => {
  if (isLoading) {
    return (
      <Box>
        <Skeleton variant="text" width={220} height={40} />
        <Skeleton variant="text" width={320} height={20} />
      </Box>
    )
  }

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 2.5 }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h1">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Stack>
  )
}

export default Header
