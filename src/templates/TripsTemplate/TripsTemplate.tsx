import { Button, Stack, Typography } from '@mui/material'
import EmptyState from '@/components/atoms/EmptyState/EmptyState'
import FilterSelect from '@/components/atoms/FilterSelect/FilterSelect'
import RowActions from '@/components/atoms/RowActions/RowActions'
import StatusChip from '@/components/atoms/StatusChip/StatusChip'
import ConfirmDialog from '@/components/molecules/ConfirmDialog/ConfirmDialog'
import Pagination from '@/components/molecules/Pagination/Pagination'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import TableToolbar from '@/components/molecules/TableToolbar/TableToolbar'
import DataTable, { type Column } from '@/components/organisms/DataTable/DataTable'
import type { CrudListController } from '@/types/crud'
import type { Option } from '@/types/common'
import {
  TRIP_PRIORITIES,
  TRIP_STATUSES,
  type TripDetail,
} from '@/types/models'
import { formatCurrency, formatDateTime } from '@/utils/format'
import { toOptions } from '@/utils/options'

const statusOptions = toOptions(TRIP_STATUSES)
const priorityOptions = toOptions(TRIP_PRIORITIES)

export interface TripsTemplateProps {
  crud: CrudListController<TripDetail>
  clientOptions: Option[]
  onCreate: () => void
  onView: (trip: TripDetail) => void
  onEdit: (trip: TripDetail) => void
}

const TripsTemplate = ({ crud, clientOptions, onCreate, onView, onEdit }: TripsTemplateProps) => {
  const columns: Column<TripDetail>[] = [
    {
      field: 'reference',
      headerName: 'Trip',
      renderCell: (trip) => (
        <Stack spacing={0.25}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {trip.reference}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {trip.origin} → {trip.destination}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'client',
      headerName: 'Client',
      hideBelow: 'md',
      renderCell: (trip) => trip.client?.name ?? '—',
    },
    {
      field: 'driver',
      headerName: 'Driver / Vehicle',
      hideBelow: 'lg',
      renderCell: (trip) => (
        <Stack spacing={0.25}>
          <Typography variant="body2">{trip.driver?.name ?? '—'}</Typography>
          <Typography variant="caption" color="text.secondary">
            {trip.vehicle?.plateNumber ?? '—'}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'scheduledAt',
      headerName: 'Scheduled',
      hideBelow: 'sm',
      renderCell: (trip) => formatDateTime(trip.scheduledAt),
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
    {
      field: 'actions',
      headerName: 'Action',
      align: 'right',
      width: 140,
      renderCell: (trip) => (
        <RowActions
          onView={() => onView(trip)}
          onEdit={() => onEdit(trip)}
          onDelete={() => crud.askDelete(trip)}
          deleteDisabledReason={
            trip.status === 'in_transit' ? 'Trip is currently in transit' : undefined
          }
        />
      ),
    },
  ]

  return (
    <>
      <SectionCard padded={false}>
        <Stack sx={{ p: 2.5, pb: 0 }}>
          <TableToolbar
            search={crud.filters.search}
            onSearch={crud.setSearch}
            searchPlaceholder="Search by reference, origin or destination…"
            addLabel="Create Trip"
            onAdd={onCreate}
            filters={
              <>
                <FilterSelect
                  label="Status"
                  value={String(crud.filters.status ?? '')}
                  onChange={(value) => crud.setFilter('status', value)}
                  options={statusOptions}
                />
                <FilterSelect
                  label="Client"
                  value={String(crud.filters.clientId ?? '')}
                  onChange={(value) => crud.setFilter('clientId', value)}
                  options={clientOptions}
                  minWidth={200}
                />
                <FilterSelect
                  label="Priority"
                  value={String(crud.filters.priority ?? '')}
                  onChange={(value) => crud.setFilter('priority', value)}
                  options={priorityOptions}
                />
              </>
            }
          />
        </Stack>

        <DataTable
          rows={crud.rows}
          columns={columns}
          getRowId={(trip) => trip.id}
          loading={crud.loading}
          error={crud.error}
          onRetry={crud.refetch}
          onRowClick={onView}
          emptyState={
            <EmptyState
              title={crud.hasActiveFilters ? 'No trips match your filters' : 'No trips yet'}
              description={
                crud.hasActiveFilters
                  ? 'Try a different search term or clear the filters.'
                  : 'Create your first trip to see it priced and tracked here.'
              }
              action={
                crud.hasActiveFilters ? (
                  <Button variant="outlined" onClick={crud.resetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button variant="contained" onClick={onCreate}>
                    Create trip
                  </Button>
                )
              }
            />
          }
        />

        <Stack sx={{ px: 2.5, pb: 2.5 }}>
          <Pagination
            meta={crud.meta}
            onPageChange={crud.setPage}
            onPageSizeChange={crud.setPageSize}
            disabled={crud.loading}
          />
        </Stack>
      </SectionCard>

      <ConfirmDialog
        open={Boolean(crud.deleting)}
        title="Delete trip"
        message={`Trip ${crud.deleting?.reference} will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        loading={crud.deleteLoading}
        onConfirm={crud.confirmDelete}
        onClose={crud.cancelDelete}
      />
    </>
  )
}

export default TripsTemplate
