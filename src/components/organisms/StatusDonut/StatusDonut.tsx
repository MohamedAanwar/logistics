import { Box, Stack, Typography, useTheme } from '@mui/material'
import { PieChart } from '@mui/x-charts/PieChart'
import { tokens, type ColorMode } from '@/theme'
import { formatNumber, humanise } from '@/utils/format'

export interface StatusDonutProps {
  data: Record<string, number>
  centerLabel: string
  centerValue: number
  height?: number
}

const StatusDonut = ({ data, centerLabel, centerValue, height = 260 }: StatusDonutProps) => {
  const theme = useTheme()
  const colors = tokens(theme.palette.mode as ColorMode)

  const entries = Object.entries(data).filter(([, value]) => value > 0)

  const series = entries.map(([status, value], index) => ({
    id: status,
    value,
    label: humanise(status),
    color: colors.chart[index % colors.chart.length],
  }))

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <PieChart
        height={height}
        series={[
          {
            data: series,
            innerRadius: 68,
            outerRadius: 100,
            paddingAngle: 2,
            cornerRadius: 6,
            highlightScope: { fade: 'global', highlight: 'item' },
          },
        ]}
        slotProps={{
          legend: {
            direction: 'horizontal',
            position: { vertical: 'bottom', horizontal: 'center' },
          },
        }}
      />

      {}
      <Stack
        sx={{
          alignItems: 'center',
          position: 'absolute',
          top: height / 2 - 34,
          left: 0,
          right: 0,
          pointerEvents: 'none',
        }}
      >
        <Typography variant="h1">{formatNumber(centerValue)}</Typography>
        <Typography variant="caption" color="text.secondary">
          {centerLabel}
        </Typography>
      </Stack>
    </Box>
  )
}

export default StatusDonut
