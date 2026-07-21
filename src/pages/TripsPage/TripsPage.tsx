import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { buildQuery, tripURL, tripsURL } from '@/hooks/URL'
import useDelete from '@/hooks/useDelete'
import useFetch from '@/hooks/useFetch'
import useOptions from '@/hooks/useOptions'
import TripsTemplate from '@/templates/TripsTemplate/TripsTemplate'
import type { Paginated } from '@/types/common'
import { CRUD_PAGE_SIZE, type CrudFilters, type CrudListController } from '@/types/crud'
import type { TripDetail } from '@/types/models'

const emptyFilters: CrudFilters = {
  page: 1,
  pageSize: CRUD_PAGE_SIZE,
  search: '',
  status: '',
  clientId: '',
  priority: '',
}

const TripsPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [filters, setFilters] = useState<CrudFilters>(() => ({
    ...emptyFilters,
    search: searchParams.get('search') ?? '',
  }))

  const query = useMemo(() => buildQuery(filters), [filters])
  const { data, loading, error, refetch } = useFetch<Paginated<TripDetail>>(tripsURL, query)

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

  const [deleting, setDeleting] = useState<TripDetail | null>(null)
  const [goDelete, setGoDelete] = useState(false)

  const { loading: deleteLoading } = useDelete({
    url: deleting ? tripURL(deleting.id) : '',
    goDelete,
    setGoDelete,
    onSuccess: () => {
      setDeleting(null)
      refetch()
    },
    onError: () => setDeleting(null),
  })

  const { options } = useOptions()

  const crud: CrudListController<TripDetail> = {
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
    hasActiveFilters: Boolean(
      filters.search || filters.status || filters.clientId || filters.priority,
    ),

    deleting,
    askDelete: (trip) => setDeleting(trip),
    cancelDelete: () => setDeleting(null),
    confirmDelete: () => setGoDelete(true),
    deleteLoading,
  }

  return (
    <TripsTemplate
      crud={crud}
      clientOptions={options.clients}
      onCreate={() => navigate('/trips/new')}
      onView={(trip) => navigate(`/trips/${trip.id}`)}
      onEdit={(trip) => navigate(`/trips/${trip.id}/edit`)}
    />
  )
}

export default TripsPage
