import { useCallback, useMemo, useState } from 'react'
import { buildQuery, vehicleURL, vehiclesURL } from '@/hooks/URL'
import { getFieldErrors } from '@/hooks/apiError'
import useDelete from '@/hooks/useDelete'
import useFetch from '@/hooks/useFetch'
import useSave from '@/hooks/useSave'
import VehiclesTemplate from '@/templates/VehiclesTemplate/VehiclesTemplate'
import type { Paginated } from '@/types/common'
import { CRUD_PAGE_SIZE, type CrudController, type CrudFilters } from '@/types/crud'
import type { Vehicle, VehicleInput } from '@/types/models'

const emptyFilters: CrudFilters = {
  page: 1,
  pageSize: CRUD_PAGE_SIZE,
  search: '',
  status: '',
  type: '',
}

const VehiclesPage = () => {
  const [filters, setFilters] = useState<CrudFilters>(emptyFilters)

  const query = useMemo(() => buildQuery(filters), [filters])
  const { data, loading, error, refetch } = useFetch<Paginated<Vehicle>>(vehiclesURL, query)

  const setFilter = useCallback((key: string, value: string | number) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
      ...(key === 'page' ? {} : { page: 1 }),
    }))
  }, [])

  const resetFilters = useCallback(
    () => setFilters((current) => ({ ...emptyFilters, pageSize: current.pageSize })),
    [],
  )

  const [editing, setEditing] = useState<Vehicle | null>(null)
  const [isFormOpen, setFormOpen] = useState(false)
  const [payload, setPayload] = useState<VehicleInput | null>(null)
  const [goSave, setGoSave] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const { loading: saving } = useSave<unknown, VehicleInput | null>({
    url: editing ? vehicleURL(editing.id) : vehiclesURL,
    method: editing ? 'put' : 'post',
    goSave,
    setGoSave,
    newObject: payload,
    onSuccess: () => {
      setFormOpen(false)
      setEditing(null)
      setFieldErrors({})
      refetch()
    },
    onError: (requestError) => setFieldErrors(getFieldErrors(requestError)),
  })

  const [deleting, setDeleting] = useState<Vehicle | null>(null)
  const [goDelete, setGoDelete] = useState(false)

  const { loading: deleteLoading } = useDelete({
    url: deleting ? vehicleURL(deleting.id) : '',
    goDelete,
    setGoDelete,
    onSuccess: () => {
      setDeleting(null)
      refetch()
    },
    onError: () => setDeleting(null),
  })

  const crud: CrudController<Vehicle, VehicleInput> = {
    rows: data?.data ?? [],
    meta: data?.meta ?? null,
    loading,
    error,
    refetch,

    filters,
    setFilter,
    setSearch: (search) => setFilter('search', search),
    setPage: (page) => setFilter('page', page),
    setPageSize: (pageSize) => setFilter('pageSize', pageSize),
    resetFilters,
    hasActiveFilters: Boolean(filters.search || filters.status || filters.type),

    editing,
    isFormOpen,
    openCreate: () => {
      setEditing(null)
      setFieldErrors({})
      setFormOpen(true)
    },
    openEdit: (vehicle) => {
      setEditing(vehicle)
      setFieldErrors({})
      setFormOpen(true)
    },
    closeForm: () => {
      setFormOpen(false)
      setEditing(null)
      setFieldErrors({})
    },
    save: (values) => {
      setPayload(values)
      setGoSave(true)
    },
    saving,
    fieldErrors,

    deleting,
    askDelete: (vehicle) => setDeleting(vehicle),
    cancelDelete: () => setDeleting(null),
    confirmDelete: () => setGoDelete(true),
    deleteLoading,
  }

  return <VehiclesTemplate crud={crud} />
}

export default VehiclesPage
