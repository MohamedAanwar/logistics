import { Avatar, Button, Stack, Typography } from '@mui/material'
import EmptyState from '@/components/atoms/EmptyState/EmptyState'
import FilterSelect from '@/components/atoms/FilterSelect/FilterSelect'
import RowActions from '@/components/atoms/RowActions/RowActions'
import StatusChip from '@/components/atoms/StatusChip/StatusChip'
import ConfirmDialog from '@/components/molecules/ConfirmDialog/ConfirmDialog'
import Pagination from '@/components/molecules/Pagination/Pagination'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import TableToolbar from '@/components/molecules/TableToolbar/TableToolbar'
import DataTable, { type Column } from '@/components/organisms/DataTable/DataTable'
import DriverFormDialog from '@/components/organisms/DriverFormDialog/DriverFormDialog'
import type { CrudController } from '@/types/crud'
import type { Option } from '@/types/common'
import { DRIVER_STATUSES, type Driver, type DriverInput } from '@/types/models'
import { formatDate, initials } from '@/utils/format'
import { toOptions } from '@/utils/options'

const statusOptions = toOptions(DRIVER_STATUSES)

const EXPIRY_WARNING_DAYS = 60

function expiresSoon(licenseExpiry: string): boolean {
  const days = (new Date(licenseExpiry).getTime() - Date.now()) / 86_400_000
  return days < EXPIRY_WARNING_DAYS
}

export interface DriversTemplateProps {
  crud: CrudController<Driver, DriverInput>
  vehicleOptions: Option[]
}

const DriversTemplate = ({ crud, vehicleOptions }: DriversTemplateProps) => {
  const columns: Column<Driver>[] = [
    {
      field: 'name',
      headerName: 'Driver',
      renderCell: (driver) => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ width: 34, height: 34, fontSize: 13, fontWeight: 600 }}>
            {initials(driver.name)}
          </Avatar>
          <Stack spacing={0.25}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {driver.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {driver.email}
            </Typography>
          </Stack>
        </Stack>
      ),
    },
    { field: 'phone', headerName: 'Phone', hideBelow: 'lg' },
    { field: 'licenseNumber', headerName: 'License', hideBelow: 'md' },
    {
      field: 'licenseExpiry',
      headerName: 'Expires',
      hideBelow: 'md',
      renderCell: (driver) => (
        <Typography
          variant="body2"
          color={expiresSoon(driver.licenseExpiry) ? 'error.main' : 'text.primary'}
          sx={{ fontWeight: expiresSoon(driver.licenseExpiry) ? 600 : 400 }}
        >
          {formatDate(driver.licenseExpiry)}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      renderCell: (driver) => <StatusChip status={driver.status} />,
    },
    {
      field: 'actions',
      headerName: 'Action',
      align: 'right',
      width: 120,
      renderCell: (driver) => (
        <RowActions
          onEdit={() => crud.openEdit(driver)}
          onDelete={() => crud.askDelete(driver)}
          deleteDisabledReason={driver.status === 'on_trip' ? 'Driver is on a trip' : undefined}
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
            searchPlaceholder="Search drivers…"
            addLabel="Add New"
            onAdd={crud.openCreate}
            filters={
              <FilterSelect
                label="Status"
                value={String(crud.filters.status ?? '')}
                onChange={(value) => crud.setFilter('status', value)}
                options={statusOptions}
              />
            }
          />
        </Stack>

        <DataTable
          rows={crud.rows}
          columns={columns}
          getRowId={(driver) => driver.id}
          loading={crud.loading}
          error={crud.error}
          onRetry={crud.refetch}
          emptyState={
            <EmptyState
              title={crud.hasActiveFilters ? 'No drivers match your filters' : 'No drivers yet'}
              description={
                crud.hasActiveFilters
                  ? 'Try a different search term or clear the filters.'
                  : 'Add drivers so trips can be assigned to them.'
              }
              action={
                crud.hasActiveFilters ? (
                  <Button variant="outlined" onClick={crud.resetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button variant="contained" onClick={crud.openCreate}>
                    Add driver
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

      <DriverFormDialog
        open={crud.isFormOpen}
        driver={crud.editing}
        vehicleOptions={vehicleOptions}
        onClose={crud.closeForm}
        onSave={crud.save}
        saving={crud.saving}
        serverErrors={crud.fieldErrors}
      />

      <ConfirmDialog
        open={Boolean(crud.deleting)}
        title="Delete driver"
        message={`“${crud.deleting?.name}” will be permanently removed from the roster.`}
        confirmLabel="Delete"
        destructive
        loading={crud.deleteLoading}
        onConfirm={crud.confirmDelete}
        onClose={crud.cancelDelete}
      />
    </>
  )
}

export default DriversTemplate
