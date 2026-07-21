import useFetchWhen, { type FetchResult, type FetchState } from './useFetchWhen'

export default function useFetch<T = unknown>(
  url: string | null,
  query?: string,
): FetchResult<T> {
  return useFetchWhen<T>(url, true, query)
}

export type { FetchResult, FetchState }
