import { Box, Card, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

export interface SectionCardProps {
  title?: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  padded?: boolean
}

const SectionCard = ({ title, subtitle, action, children, padded = true }: SectionCardProps) => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    {(title || action) && (
      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          p: 2.5,
          pb: subtitle ? 1.5 : 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          {title && <Typography variant="h3">{title}</Typography>}
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Stack>
    )}

    <Box
      sx={{
        flexGrow: 1,
        minWidth: 0,
        ...(padded ? { px: 2.5, pb: 2.5, pt: title ? 0 : 2.5 } : {}),
      }}
    >
      {children}
    </Box>
  </Card>
)

export default SectionCard
