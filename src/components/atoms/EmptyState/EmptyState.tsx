import { Box, Stack, Typography } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import type { ReactNode } from 'react'

export interface EmptyStateProps {
  title?: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}

const EmptyState = ({ title = 'Nothing here yet', description, action, icon }: EmptyStateProps) => (
  <Stack spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'center', py: 6, px: 3 }}>
    <Box sx={{ color: 'text.disabled', display: 'flex' }}>
      {icon ?? <InboxOutlinedIcon sx={{ fontSize: 48 }} />}
    </Box>

    <Typography variant="h3">{title}</Typography>

    {description && (
      <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 420 }}>
        {description}
      </Typography>
    )}

    {action && <Box sx={{ pt: 1 }}>{action}</Box>}
  </Stack>
)

export default EmptyState
