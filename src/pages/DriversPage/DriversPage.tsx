import { useCallback, useMemo, useState } from 'react'
import { buildQuery, driverURL, driversURL } from '@/hooks/URL'
import { getFieldErrors } from '@/hooks/apiError'
import useDelete from '@/hooks/useDelete'
import useFetch from '@/hooks/useFetch'
import useOptions from '@/hooks/useOptions'
import useSave from '@/hooks/useSave'
import DriversTemplate from '@/templates/DriversTemplate/DriversTemplate'
import type { Paginated } from '@/types/common'
import { CRUD_PAGE_SIZE, type CrudController, type CrudFilters } from '@/types/crud'
import type { Driver, DriverInput } from '@/types/models'

const emptyFilters: CrudFilters = {
  page: 1,
  pageSize: CRUD_PAGE_SIZE,
  search: '',
  status: '',
}

const DriversPage = () => {
  const [filters, setFilters] = useState<CrudFilters>(emptyFilters)

  const query = useMemo(() => buildQuery(filters), [filters])
  const { data, loading, error, refetch } = useFetch<Paginated<Driver>>(driversURL, query)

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

  const [editing, setEditing] = useState<Driver | null>(null)
  const [isFormOpen, setFormOpen] = useState(false)
  const [payload, setPayload] = useState<DriverInput | null>(null)
  const [goSave, setGoSave] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const { loading: saving } = useSave<unknown, DriverInput | null>({
    url: editing ? driverURL(editing.id) : driversURL,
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

  const [deleting, setDeleting] = useState<Driver | null>(null)
  const [goDelete, setGoDelete] = useState(false)

  const { loading: deleteLoading } = useDelete({
    url: deleting ? driverURL(deleting.id) : '',
    goDelete,
    setGoDelete,
    onSuccess: () => {
      setDeleting(null)
      refetch()
    },
    onError: () => setDeleting(null),
  })

  const { options } = useOptions()

  const crud: CrudController<Driver, DriverInput> = {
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
    hasActiveFilters: Boolean(filters.search || filters.status),

    editing,
    isFormOpen,
    openCreate: () => {
      setEditing(null)
      setFieldErrors({})
      setFormOpen(true)
    },
    openEdit: (driver) => {
      setEditing(driver)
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
    askDelete: (driver) => setDeleting(driver),
    cancelDelete: () => setDeleting(null),
    confirmDelete: () => setGoDelete(true),
    deleteLoading,
  }

  return <DriversTemplate crud={crud} vehicleOptions={options.vehicles} />
}

export default DriversPage
