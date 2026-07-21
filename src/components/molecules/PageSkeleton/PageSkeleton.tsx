import { Card, Skeleton, Stack } from '@mui/material'
import Grid from '@mui/material/Grid'
import SkeletonLoader from '@/components/atoms/SkeletonLoader/SkeletonLoader'

export type PageSkeletonVariant = 'form' | 'detail' | 'shell'

export interface PageSkeletonProps {
  variant?: PageSkeletonVariant
}

const HeaderSkeleton = () => (
  <Stack spacing={1}>
    <Skeleton variant="text" width={220} height={38} animation="wave" />
    <Skeleton variant="text" width={320} height={20} animation="wave" />
  </Stack>
)

const PageSkeleton = ({ variant = 'form' }: PageSkeletonProps) => {
  if (variant === 'shell') {
    return (
      <Stack direction="row" sx={{ height: '100dvh' }}>
        <Stack spacing={1.5} sx={{ width: 268, p: 2.5, display: { xs: 'none', md: 'flex' } }}>
          <Skeleton variant="rounded" height={38} animation="wave" />
          <SkeletonLoader count={6} height={40} spacing={1} />
        </Stack>

        <Stack spacing={2.5} sx={{ flexGrow: 1, p: 3 }}>
          <Skeleton variant="rounded" height={56} animation="wave" />
          <Grid container spacing={2.5}>
            {Array.from({ length: 4 }, (_, index) => (
              <Grid key={index} size={{ xs: 12, sm: 6, lg: 3 }}>
                <Skeleton variant="rounded" height={88} animation="wave" />
              </Grid>
            ))}
          </Grid>
          <Skeleton variant="rounded" height={320} animation="wave" />
        </Stack>
      </Stack>
    )
  }

  if (variant === 'detail') {
    return (
      <Stack spacing={2.5}>
        <HeaderSkeleton />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2.5}>
              <Card sx={{ p: 2.5 }}>
                <SkeletonLoader count={4} height={44} />
              </Card>
              <Card sx={{ p: 2.5 }}>
                <SkeletonLoader count={3} height={44} />
              </Card>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ p: 2.5 }}>
              <SkeletonLoader count={6} height={22} spacing={1.25} variant="text" />
              <Skeleton variant="rounded" height={64} animation="wave" sx={{ mt: 2 }} />
            </Card>
          </Grid>
        </Grid>
      </Stack>
    )
  }

  return (
    <Stack spacing={2.5}>
      <HeaderSkeleton />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2.5}>
            {[4, 6, 2].map((fieldCount, index) => (
              <Card key={index} sx={{ p: 2.5 }}>
                <Stack spacing={2}>
                  <Skeleton variant="text" width={180} height={26} animation="wave" />
                  <Grid container spacing={2}>
                    {Array.from({ length: fieldCount }, (_, field) => (
                      <Grid key={field} size={{ xs: 12, sm: 6 }}>
                        <Skeleton variant="rounded" height={44} animation="wave" />
                      </Grid>
                    ))}
                  </Grid>
                </Stack>
              </Card>
            ))}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ p: 2.5 }}>
            <SkeletonLoader count={6} height={22} spacing={1.25} variant="text" />
            <Skeleton variant="rounded" height={64} animation="wave" sx={{ mt: 2 }} />
          </Card>
        </Grid>
      </Grid>
    </Stack>
  )
}

export default PageSkeleton
