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
import VehicleFormDialog from '@/components/organisms/VehicleFormDialog/VehicleFormDialog'
import type { CrudController } from '@/types/crud'
import {
  VEHICLE_STATUSES,
  VEHICLE_TYPES,
  type Vehicle,
  type VehicleInput,
} from '@/types/models'
import { formatNumber, humanise } from '@/utils/format'
import { toOptions } from '@/utils/options'

const statusOptions = toOptions(VEHICLE_STATUSES)
const typeOptions = toOptions(VEHICLE_TYPES)

export interface VehiclesTemplateProps {
  crud: CrudController<Vehicle, VehicleInput>
}

const VehiclesTemplate = ({ crud }: VehiclesTemplateProps) => {
  const columns: Column<Vehicle>[] = [
    {
      field: 'plateNumber',
      headerName: 'Vehicle',
      renderCell: (vehicle) => (
        <Stack spacing={0.25}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {vehicle.plateNumber}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {vehicle.make} {vehicle.model} · {vehicle.year}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'type',
      headerName: 'Body type',
      hideBelow: 'sm',
      renderCell: (vehicle) => humanise(vehicle.type),
    },
    {
      field: 'capacityKg',
      headerName: 'Capacity',
      align: 'right',
      hideBelow: 'md',
      renderCell: (vehicle) => `${formatNumber(vehicle.capacityKg)} kg`,
    },
    {
      field: 'odometerKm',
      headerName: 'Odometer',
      align: 'right',
      hideBelow: 'lg',
      renderCell: (vehicle) => `${formatNumber(vehicle.odometerKm)} km`,
    },
    {
      field: 'status',
      headerName: 'Status',
      renderCell: (vehicle) => <StatusChip status={vehicle.status} />,
    },
    {
      field: 'actions',
      headerName: 'Action',
      align: 'right',
      width: 120,
      renderCell: (vehicle) => (
        <RowActions
          onEdit={() => crud.openEdit(vehicle)}
          onDelete={() => crud.askDelete(vehicle)}
          deleteDisabledReason={
            vehicle.status === 'in_transit' ? 'Vehicle is currently on a trip' : undefined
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
            searchPlaceholder="Search by plate, make or model…"
            addLabel="Add New"
            onAdd={crud.openCreate}
            filters={
              <>
                <FilterSelect
                  label="Status"
                  value={String(crud.filters.status ?? '')}
                  onChange={(value) => crud.setFilter('status', value)}
                  options={statusOptions}
                />
                <FilterSelect
                  label="Type"
                  value={String(crud.filters.type ?? '')}
                  onChange={(value) => crud.setFilter('type', value)}
                  options={typeOptions}
                />
              </>
            }
          />
        </Stack>

        <DataTable
          rows={crud.rows}
          columns={columns}
          getRowId={(vehicle) => vehicle.id}
          loading={crud.loading}
          error={crud.error}
          onRetry={crud.refetch}
          emptyState={
            <EmptyState
              title={crud.hasActiveFilters ? 'No vehicles match your filters' : 'No vehicles yet'}
              description={
                crud.hasActiveFilters
                  ? 'Try a different search term or clear the filters.'
                  : 'Register your first vehicle to start assigning trips.'
              }
              action={
                crud.hasActiveFilters ? (
                  <Button variant="outlined" onClick={crud.resetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button variant="contained" onClick={crud.openCreate}>
                    Add vehicle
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

      <VehicleFormDialog
        open={crud.isFormOpen}
        vehicle={crud.editing}
        onClose={crud.closeForm}
        onSave={crud.save}
        saving={crud.saving}
        serverErrors={crud.fieldErrors}
      />

      <ConfirmDialog
        open={Boolean(crud.deleting)}
        title="Delete vehicle"
        message={`“${crud.deleting?.plateNumber}” will be permanently removed from the fleet.`}
        confirmLabel="Delete"
        destructive
        loading={crud.deleteLoading}
        onConfirm={crud.confirmDelete}
        onClose={crud.cancelDelete}
      />
    </>
  )
}

export default VehiclesTemplate
