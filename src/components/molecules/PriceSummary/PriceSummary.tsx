import { Box, Divider, Skeleton, Stack, Typography } from '@mui/material'
import { formatCurrency } from '@/utils/format'
import type { PriceBreakdown } from '@/types/models'

export interface PriceSummaryProps {
  price: PriceBreakdown | null
  loading?: boolean
  placeholder?: string
}

const Line = ({
  label,
  value,
  muted = false,
}: {
  label: string
  value: string
  muted?: boolean
}) => (
  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
    <Typography variant="body2" color={muted ? 'text.secondary' : 'text.primary'}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{ fontWeight: 600 }}
      color={muted ? 'text.secondary' : undefined}
    >
      {value}
    </Typography>
  </Stack>
)

const PriceSummary = ({
  price,
  loading = false,
  placeholder = 'Choose a shipment type and enter distance and weight to see a price.',
}: PriceSummaryProps) => {
  if (loading && !price) {
    return (
      <Stack spacing={1.25}>
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} variant="text" height={22} />
        ))}
        <Skeleton variant="rounded" height={54} sx={{ mt: 1 }} />
      </Stack>
    )
  }

  if (!price) {
    return (
      <Typography variant="body2" color="text.secondary">
        {placeholder}
      </Typography>
    )
  }

  return (
    <Stack spacing={1.25} sx={{ opacity: loading ? 0.55 : 1, transition: 'opacity 150ms' }}>
      <Line label="Base price" value={formatCurrency(price.basePrice)} />
      <Line label="Distance" value={formatCurrency(price.distanceCost)} />
      <Line label="Weight" value={formatCurrency(price.weightCost)} />

      {price.priorityCost > 0 && (
        <Line label="Express surcharge" value={formatCurrency(price.priorityCost)} />
      )}
      {price.refrigerationCost > 0 && (
        <Line label="Refrigeration" value={formatCurrency(price.refrigerationCost)} />
      )}

      <Divider sx={{ my: 0.5 }} />

      <Line label="Subtotal" value={formatCurrency(price.subtotal)} muted />
      <Line label="Tax (14%)" value={formatCurrency(price.tax)} muted />

      <Box
        sx={{
          mt: 1,
          p: 2,
          borderRadius: 2.5,
          backgroundColor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" sx={{ opacity: 0.75 }}>
            Total
          </Typography>
          <Typography variant="h2" sx={{ color: 'inherit' }}>
            {formatCurrency(price.total)}
          </Typography>
        </Stack>
      </Box>
    </Stack>
  )
}

export default PriceSummary
