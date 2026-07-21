import { Card, CardContent, Skeleton, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import IconTile, { type AccentName } from '@/components/atoms/IconTile/IconTile'

export interface StatCardProps {
  label: string
  value: ReactNode
  icon: ReactNode
  accent?: AccentName
  loading?: boolean
}

const StatCard = ({ label, value, icon, accent = 'blue', loading = false }: StatCardProps) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ '&:last-child': { pb: 2 }, py: 2 }}>
      <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
        <IconTile icon={icon} accent={accent} />

        <Stack spacing={0.25} sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" noWrap>
            {label}
          </Typography>

          {loading ? (
            <Skeleton variant="text" width={80} height={30} />
          ) : (
            <Typography variant="h2" noWrap>
              {value}
            </Typography>
          )}
        </Stack>
      </Stack>
    </CardContent>
  </Card>
)

export default StatCard
