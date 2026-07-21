import { Box, useTheme } from '@mui/material'
import { LineChart } from '@mui/x-charts/LineChart'
import { tokens, type ColorMode } from '@/theme'
import { formatCurrency } from '@/utils/format'

export interface RevenueChartProps {
  data: { month: string; total: number }[]
  height?: number
}

function monthLabel(month: string): string {
  const [year, monthPart] = month.split('-')
  const date = new Date(Number(year), Number(monthPart) - 1, 1)
  return date.toLocaleDateString('en-US', { month: 'short' })
}

const RevenueChart = ({ data, height = 280 }: RevenueChartProps) => {
  const theme = useTheme()
  const colors = tokens(theme.palette.mode as ColorMode)

  return (
    <Box sx={{ width: '100%' }}>
      <LineChart
        height={height}
        margin={{ left: 8, right: 8, top: 16, bottom: 8 }}
        xAxis={[
          {
            scaleType: 'point',
            data: data.map((entry) => monthLabel(entry.month)),
            disableLine: true,
            disableTicks: true,
          },
        ]}
        yAxis={[
          {
            disableLine: true,
            disableTicks: true,
            valueFormatter: (value: number) =>
              value >= 1000 ? `${Math.round(value / 1000)}k` : String(value),
          },
        ]}
        series={[
          {
            data: data.map((entry) => entry.total),
            label: 'Revenue',
            area: true,
            showMark: false,
            curve: 'catmullRom',
            color: colors.accent,
            valueFormatter: (value) => (value === null ? '—' : formatCurrency(value)),
          },
        ]}
        slotProps={{ legend: { position: { vertical: 'top', horizontal: 'end' } } }}
        sx={{
          '& .MuiAreaElement-root': { fillOpacity: 0.18 },
          '& .MuiChartsAxis-tickLabel': { fill: colors.text.secondary, fontSize: 12 },
        }}
      />
    </Box>
  )
}

export default RevenueChart
