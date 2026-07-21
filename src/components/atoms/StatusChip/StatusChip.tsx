import { Chip, useTheme, type ChipProps } from '@mui/material'
import { tokens, type ColorMode } from '@/theme'
import { humanise } from '@/utils/format'
import type { AccentName } from '../IconTile/IconTile'

const ACCENT_BY_STATUS: Record<string, AccentName> = {
  active: 'green',
  inactive: 'red',
  available: 'blue',
  in_transit: 'indigo',
  maintenance: 'yellow',
  on_trip: 'indigo',
  off_duty: 'red',
  pending: 'yellow',
  delivered: 'green',
  cancelled: 'red',
  standard: 'blue',
  express: 'pink',
  admin: 'green',
  dispatcher: 'blue',
}

export interface StatusChipProps extends Omit<ChipProps, 'label' | 'color'> {
  status: string
  accent?: AccentName
}

const StatusChip = ({ status, accent, ...props }: StatusChipProps) => {
  const theme = useTheme()
  const colors = tokens(theme.palette.mode as ColorMode)
  const pair = colors.accents[accent ?? ACCENT_BY_STATUS[status] ?? 'blue']

  return (
    <Chip
      label={humanise(status)}
      sx={{
        backgroundColor: pair.soft,
        color: pair.main,
        border: 'none',
        px: 0.5,
      }}
      {...props}
    />
  )
}

export default StatusChip
