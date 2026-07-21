import { Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

export interface DetailItemProps {
  label: string
  value: ReactNode
}

const DetailItem = ({ label, value }: DetailItemProps) => (
  <Stack spacing={0.5}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>

    {typeof value === 'string' || typeof value === 'number' ? (
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value || '—'}
      </Typography>
    ) : (
      value
    )}
  </Stack>
)

export default DetailItem
