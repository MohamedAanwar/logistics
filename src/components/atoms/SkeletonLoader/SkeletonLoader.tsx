import { Skeleton, Stack } from '@mui/material'

export interface SkeletonLoaderProps {
  count?: number
  height?: number | string
  width?: number | string
  variant?: 'text' | 'rectangular' | 'rounded' | 'circular'
  spacing?: number
}

const SkeletonLoader = ({
  count = 3,
  height = 48,
  width = '100%',
  variant = 'rounded',
  spacing = 1.5,
}: SkeletonLoaderProps) => (
  <Stack spacing={spacing} sx={{ width: '100%' }}>
    {Array.from({ length: count }, (_, index) => (
      <Skeleton key={index} variant={variant} width={width} height={height} animation="wave" />
    ))}
  </Stack>
)

export default SkeletonLoader
