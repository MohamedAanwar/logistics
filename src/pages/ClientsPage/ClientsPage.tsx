import { useCallback, useMemo, useState } from 'react'
import { buildQuery, clientURL, clientsURL } from '@/hooks/URL'
import { getFieldErrors } from '@/hooks/apiError'
import useDelete from '@/hooks/useDelete'
import useFetch from '@/hooks/useFetch'
import useOptions from '@/hooks/useOptions'
import useSave from '@/hooks/useSave'
import ClientsTemplate from '@/templates/ClientsTemplate/ClientsTemplate'
import type { Paginated } from '@/types/common'
import { CRUD_PAGE_SIZE, type CrudController, type CrudFilters } from '@/types/crud'
import type { Client, ClientInput } from '@/types/models'
import { toPlainOptions } from '@/utils/options'

const emptyFilters: CrudFilters = {
  page: 1,
  pageSize: CRUD_PAGE_SIZE,
  search: '',
  status: '',
  city: '',
}

const ClientsPage = () => {
  const [filters, setFilters] = useState<CrudFilters>(emptyFilters)

  const query = useMemo(() => buildQuery(filters), [filters])
  const { data, loading, error, refetch } = useFetch<Paginated<Client>>(clientsURL, query)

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

  const [editing, setEditing] = useState<Client | null>(null)
  const [isFormOpen, setFormOpen] = useState(false)
  const [payload, setPayload] = useState<ClientInput | null>(null)
  const [goSave, setGoSave] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const { loading: saving } = useSave<unknown, ClientInput | null>({
    url: editing ? clientURL(editing.id) : clientsURL,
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

  const [deleting, setDeleting] = useState<Client | null>(null)
  const [goDelete, setGoDelete] = useState(false)

  const { loading: deleteLoading } = useDelete({
    url: deleting ? clientURL(deleting.id) : '',
    goDelete,
    setGoDelete,
    onSuccess: () => {
      setDeleting(null)
      refetch()
    },
    onError: () => setDeleting(null),
  })

  const { options } = useOptions()

  const crud: CrudController<Client, ClientInput> = {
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
    hasActiveFilters: Boolean(filters.search || filters.status || filters.city),

    editing,
    isFormOpen,
    openCreate: () => {
      setEditing(null)
      setFieldErrors({})
      setFormOpen(true)
    },
    openEdit: (client) => {
      setEditing(client)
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
    askDelete: (client) => setDeleting(client),
    cancelDelete: () => setDeleting(null),
    confirmDelete: () => setGoDelete(true),
    deleteLoading,
  }

  return <ClientsTemplate crud={crud} cityOptions={toPlainOptions(options.cities)} />
}

export default ClientsPage
