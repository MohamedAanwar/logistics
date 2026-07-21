import { Button, Stack, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined'
import DirectionsBusFilledOutlinedIcon from '@mui/icons-material/DirectionsBusFilledOutlined'
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined'
import { Link as RouterLink } from 'react-router-dom'
import ErrorState from '@/components/atoms/ErrorState/ErrorState'
import StatusChip from '@/components/atoms/StatusChip/StatusChip'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import StatCard from '@/components/molecules/StatCard/StatCard'
import DataTable, { type Column } from '@/components/organisms/DataTable/DataTable'
import RevenueChart from '@/components/organisms/RevenueChart/RevenueChart'
import StatusDonut from '@/components/organisms/StatusDonut/StatusDonut'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'
import type { DashboardSummary, TripDetail } from '@/types/models'

export interface DashboardTemplateProps {
  summary: DashboardSummary | null
  loading: boolean
  error: unknown
  onRetry: () => void
}

const recentTripColumns: Column<TripDetail>[] = [
  {
    field: 'reference',
    headerName: 'Trip',
    renderCell: (trip) => (
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {trip.reference}
      </Typography>
    ),
  },
  {
    field: 'client',
    headerName: 'Client',
    hideBelow: 'sm',
    renderCell: (trip) => trip.client?.name ?? '—',
  },
  {
    field: 'route',
    headerName: 'Route',
    hideBelow: 'md',
    renderCell: (trip) => `${trip.origin} → ${trip.destination}`,
  },
  {
    field: 'scheduledAt',
    headerName: 'Scheduled',
    hideBelow: 'lg',
    renderCell: (trip) => formatDate(trip.scheduledAt),
  },
  {
    field: 'status',
    headerName: 'Status',
    renderCell: (trip) => <StatusChip status={trip.status} />,
  },
  {
    field: 'price',
    headerName: 'Total',
    align: 'right',
    renderCell: (trip) => (
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {formatCurrency(trip.price.total)}
      </Typography>
    ),
  },
]

const DashboardTemplate = ({ summary, loading, error, onRetry }: DashboardTemplateProps) => {
  if (error) {
    return <ErrorState error={error} title="Could not load the dashboard" onRetry={onRetry} />
  }

  const totals = summary?.totals
  const tripsByStatus = summary?.tripsByStatus ?? {}

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Total Clients"
            value={formatNumber(totals?.clients ?? 0)}
            icon={<GroupsOutlinedIcon />}
            accent="blue"
            loading={loading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Total Trips"
            value={formatNumber(totals?.trips ?? 0)}
            icon={<LocalShippingOutlinedIcon />}
            accent="indigo"
            loading={loading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Fleet Vehicles"
            value={formatNumber(totals?.vehicles ?? 0)}
            icon={<DirectionsBusFilledOutlinedIcon />}
            accent="pink"
            loading={loading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Revenue Delivered"
            value={formatCurrency(summary?.revenue.total ?? 0)}
            icon={<PaidOutlinedIcon />}
            accent="green"
            loading={loading}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <SectionCard
            title="Revenue Performance"
            subtitle="Delivered trip revenue over the last six months"
          >
            {summary && <RevenueChart data={summary.monthlyRevenue} />}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <SectionCard title="Trips by Status" subtitle="Current mix across the whole book">
            {summary && (
              <StatusDonut
                data={tripsByStatus}
                centerValue={totals?.trips ?? 0}
                centerLabel="Total trips"
              />
            )}
          </SectionCard>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <StatCard
              label="Fleet Utilisation"
              value={`${summary?.fleetUtilisation ?? 0}%`}
              icon={<DirectionsBusFilledOutlinedIcon />}
              accent="teal"
              loading={loading}
            />
            <StatCard
              label="Drivers Available"
              value={formatNumber(summary?.driversAvailable ?? 0)}
              icon={<GroupsOutlinedIcon />}
              accent="yellow"
              loading={loading}
            />
            <StatCard
              label="Shipment Types"
              value={formatNumber(totals?.shipmentTypes ?? 0)}
              icon={<LocalShippingOutlinedIcon />}
              accent="red"
              loading={loading}
            />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <SectionCard
            title="Recent Trips"
            subtitle="The five most recently scheduled trips"
            padded={false}
            action={
              <Button component={RouterLink} to="/trips" size="small">
                See all
              </Button>
            }
          >
            <DataTable
              rows={summary?.recentTrips ?? []}
              columns={recentTripColumns}
              getRowId={(trip) => trip.id}
              loading={loading}
              skeletonRows={5}
            />
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  )
}

export default DashboardTemplate
