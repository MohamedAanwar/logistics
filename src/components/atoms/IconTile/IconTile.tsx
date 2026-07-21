import { Box, useTheme } from '@mui/material'
import type { ReactNode } from 'react'
import { tokens, type ColorMode } from '@/theme'

export type AccentName = keyof ReturnType<typeof tokens>['accents']

export interface IconTileProps {
  icon: ReactNode
  accent?: AccentName
  size?: number
}

const IconTile = ({ icon, accent = 'blue', size = 44 }: IconTileProps) => {
  const theme = useTheme()
  const colors = tokens(theme.palette.mode as ColorMode)
  const pair = colors.accents[accent]

  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${size / 3.4}px`,
        display: 'grid',
        placeItems: 'center',
        backgroundColor: pair.soft,
        color: pair.main,
        '& .MuiSvgIcon-root': { fontSize: size * 0.5 },
      }}
    >
      {icon}
    </Box>
  )
}

export default IconTile
