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

export interface Option {
  id: string
  label: string
}
