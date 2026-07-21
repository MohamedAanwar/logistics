import { Button, Stack, Typography } from '@mui/material'
import EmptyState from '@/components/atoms/EmptyState/EmptyState'
import FilterSelect from '@/components/atoms/FilterSelect/FilterSelect'
import RowActions from '@/components/atoms/RowActions/RowActions'
import StatusChip from '@/components/atoms/StatusChip/StatusChip'
import ConfirmDialog from '@/components/molecules/ConfirmDialog/ConfirmDialog'
import Pagination from '@/components/molecules/Pagination/Pagination'
import SectionCard from '@/components/molecules/SectionCard/SectionCard'
import TableToolbar from '@/components/molecules/TableToolbar/TableToolbar'
import ClientFormDialog from '@/components/organisms/ClientFormDialog/ClientFormDialog'
import DataTable, { type Column } from '@/components/organisms/DataTable/DataTable'
import type { CrudController } from '@/types/crud'
import type { Option } from '@/types/common'
import { CLIENT_STATUSES, type Client, type ClientInput } from '@/types/models'
import { toOptions } from '@/utils/options'

const statusOptions = toOptions(CLIENT_STATUSES)

export interface ClientsTemplateProps {
  crud: CrudController<Client, ClientInput>
  cityOptions: Option[]
}

const ClientsTemplate = ({ crud, cityOptions }: ClientsTemplateProps) => {
  const columns: Column<Client>[] = [
    {
      field: 'name',
      headerName: 'Client',
      renderCell: (client) => (
        <Stack spacing={0.25}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {client.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {client.email}
          </Typography>
        </Stack>
      ),
    },
    { field: 'contactPerson', headerName: 'Contact person', hideBelow: 'md' },
    { field: 'phone', headerName: 'Phone', hideBelow: 'lg' },
    { field: 'city', headerName: 'City', hideBelow: 'sm' },
    {
      field: 'status',
      headerName: 'Status',
      renderCell: (client) => <StatusChip status={client.status} />,
    },
    {
      field: 'actions',
      headerName: 'Action',
      align: 'right',
      width: 120,
      renderCell: (client) => (
        <RowActions onEdit={() => crud.openEdit(client)} onDelete={() => crud.askDelete(client)} />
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
            searchPlaceholder="Search clients…"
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
                  label="City"
                  value={String(crud.filters.city ?? '')}
                  onChange={(value) => crud.setFilter('city', value)}
                  options={cityOptions}
                  minWidth={170}
                />
              </>
            }
          />
        </Stack>

        <DataTable
          rows={crud.rows}
          columns={columns}
          getRowId={(client) => client.id}
          loading={crud.loading}
          error={crud.error}
          onRetry={crud.refetch}
          emptyState={
            <EmptyState
              title={crud.hasActiveFilters ? 'No clients match your filters' : 'No clients yet'}
              description={
                crud.hasActiveFilters
                  ? 'Try a different search term or clear the filters.'
                  : 'Add your first client to start booking trips for them.'
              }
              action={
                crud.hasActiveFilters ? (
                  <Button variant="outlined" onClick={crud.resetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button variant="contained" onClick={crud.openCreate}>
                    Add client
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

      <ClientFormDialog
        open={crud.isFormOpen}
        client={crud.editing}
        onClose={crud.closeForm}
        onSave={crud.save}
        saving={crud.saving}
        serverErrors={crud.fieldErrors}
      />

      <ConfirmDialog
        open={Boolean(crud.deleting)}
        title="Delete client"
        message={`“${crud.deleting?.name}” will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={crud.deleteLoading}
        onConfirm={crud.confirmDelete}
        onClose={crud.cancelDelete}
      />
    </>
  )
}

export default ClientsTemplate
