import { Button, Stack, Typography } from '@mui/material'
import AcUnitIcon from '@mui/icons-material/AcUnit'
import EmptyState from '@/components/atoms/EmptyState/EmptyState'
import FilterSelect from '@/components/atoms/FilterSelect/FilterSelect'
import RowActions from '@/components/atoms/RowActions/RowActions'
import StatusChip from '@/components/atoms/StatusChip/StatusChip'
import ConfirmDialog from '@/components/molecules/ConfirmDialog/ConfirmDialog'
import Pagination from '@/components/molecules/Pagination/Pagination'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import TableToolbar from '@/components/molecules/TableToolbar/TableToolbar'
import DataTable, { type Column } from '@/components/organisms/DataTable/DataTable'
import ShipmentTypeFormDialog from '@/components/organisms/ShipmentTypeFormDialog/ShipmentTypeFormDialog'
import type { CrudController } from '@/types/crud'
import type { ShipmentType, ShipmentTypeInput } from '@/types/models'
import { formatCurrency } from '@/utils/format'

const availabilityOptions = [
  { id: 'true', label: 'Available' },
  { id: 'false', label: 'Unavailable' },
]

export interface ShipmentTypesTemplateProps {
  crud: CrudController<ShipmentType, ShipmentTypeInput>
}

const ShipmentTypesTemplate = ({ crud }: ShipmentTypesTemplateProps) => {
  const columns: Column<ShipmentType>[] = [
    {
      field: 'name',
      headerName: 'Shipment type',
      renderCell: (shipmentType) => (
        <Stack spacing={0.25}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {shipmentType.name}
            </Typography>
            {shipmentType.requiresRefrigeration && (
              <AcUnitIcon sx={{ fontSize: 15, color: 'info.main' }} titleAccess="Refrigerated" />
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 380 }} noWrap>
            {shipmentType.description}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'basePrice',
      headerName: 'Base price',
      align: 'right',
      hideBelow: 'sm',
      renderCell: (shipmentType) => formatCurrency(shipmentType.basePrice),
    },
    {
      field: 'pricePerKm',
      headerName: 'Per km',
      align: 'right',
      hideBelow: 'md',
      renderCell: (shipmentType) => formatCurrency(shipmentType.pricePerKm),
    },
    {
      field: 'pricePerKg',
      headerName: 'Per kg',
      align: 'right',
      hideBelow: 'md',
      renderCell: (shipmentType) => formatCurrency(shipmentType.pricePerKg),
    },
    {
      field: 'active',
      headerName: 'Availability',
      renderCell: (shipmentType) => (
        <StatusChip status={shipmentType.active ? 'active' : 'inactive'} />
      ),
    },
    {
      field: 'actions',
      headerName: 'Action',
      align: 'right',
      width: 120,
      renderCell: (shipmentType) => (
        <RowActions
          onEdit={() => crud.openEdit(shipmentType)}
          onDelete={() => crud.askDelete(shipmentType)}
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
            searchPlaceholder="Search shipment types…"
            addLabel="Add New"
            onAdd={crud.openCreate}
            filters={
              <FilterSelect
                label="Availability"
                value={String(crud.filters.active ?? '')}
                onChange={(value) => crud.setFilter('active', value)}
                options={availabilityOptions}
                minWidth={190}
              />
            }
          />
        </Stack>

        <DataTable
          rows={crud.rows}
          columns={columns}
          getRowId={(shipmentType) => shipmentType.id}
          loading={crud.loading}
          error={crud.error}
          onRetry={crud.refetch}
          emptyState={
            <EmptyState
              title={
                crud.hasActiveFilters ? 'No shipment types match your filters' : 'No shipment types'
              }
              description={
                crud.hasActiveFilters
                  ? 'Try a different search term or clear the filters.'
                  : 'Shipment types define the rates every trip is priced with.'
              }
              action={
                crud.hasActiveFilters ? (
                  <Button variant="outlined" onClick={crud.resetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button variant="contained" onClick={crud.openCreate}>
                    Add shipment type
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

      <ShipmentTypeFormDialog
        open={crud.isFormOpen}
        shipmentType={crud.editing}
        onClose={crud.closeForm}
        onSave={crud.save}
        saving={crud.saving}
        serverErrors={crud.fieldErrors}
      />

      <ConfirmDialog
        open={Boolean(crud.deleting)}
        title="Delete shipment type"
        message={`“${crud.deleting?.name}” will be permanently removed. Existing trips keep their prices.`}
        confirmLabel="Delete"
        destructive
        loading={crud.deleteLoading}
        onConfirm={crud.confirmDelete}
        onClose={crud.cancelDelete}
      />
    </>
  )
}

export default ShipmentTypesTemplate
