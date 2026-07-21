export interface Paginated<T> {
  data: T[]
  meta: PageMeta
}

export interface PageMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface ListParams {
  page?: number
  pageSize?: number
  search?: string
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}

export interface ApiErrorBody {
  message: string
  errors?: Record<string, string>
}

export interface Option {
  id: string
  label: string
}
