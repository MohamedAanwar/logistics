import type { PageMeta } from './common'

export const CRUD_PAGE_SIZE = 10

export interface CrudFilters {
  page: number
  pageSize: number
  search: string
  [key: string]: string | number
}

/** List, filtering and delete state — all a page needs when its form lives on its own route. */
export interface CrudListController<T> {
  rows: T[]
  meta: PageMeta | null
  loading: boolean
  error: unknown
  refetch: () => void

  filters: CrudFilters
  setFilter: (key: string, value: string | number) => void
  setSearch: (search: string) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  resetFilters: () => void
  hasActiveFilters: boolean

  deleting: T | null
  askDelete: (record: T) => void
  cancelDelete: () => void
  confirmDelete: () => void
  deleteLoading: boolean
}

/** Adds the inline create/edit dialog state on top of {@link CrudListController}. */
export interface CrudController<T, TPayload> extends CrudListController<T> {
  editing: T | null
  isFormOpen: boolean
  openCreate: () => void
  openEdit: (record: T) => void
  closeForm: () => void
  save: (values: TPayload) => void
  saving: boolean
  fieldErrors: Record<string, string>
}
