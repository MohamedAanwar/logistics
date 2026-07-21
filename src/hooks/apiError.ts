import axios, { type AxiosError } from 'axios'

export interface ApiErrorBody {
  error?: { message?: string }
  errors?: { field?: string; message: string }[]
  fields?: Record<string, string>
  message?: { message?: string } | string
  exception?: string
}

export type ApiRequestError = AxiosError<ApiErrorBody>

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.'
const NETWORK_MESSAGE = 'Cannot reach the server. Check your connection and try again.'

export function isApiError(error: unknown): error is ApiRequestError {
  return axios.isAxiosError(error)
}

export function isCancel(error: unknown): boolean {
  return axios.isCancel(error)
}

export function isAuthError(error: unknown): boolean {
  if (!isApiError(error)) return false
  const status = error.response?.status
  return status === 401 || status === 403
}

export function getErrorMessage(error: unknown): string {
  if (!isApiError(error)) {
    return error instanceof Error ? error.message : FALLBACK_MESSAGE
  }

  if (!error.response) return NETWORK_MESSAGE

  const body = error.response.data
  const nested = typeof body?.message === 'object' ? body.message?.message : body?.message

  return body?.error?.message || nested || body?.exception || error.message || FALLBACK_MESSAGE
}

export function getValidationMessages(error: unknown): string[] {
  if (!isApiError(error)) return []
  return error.response?.data?.errors?.map((entry) => entry.message) ?? []
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!isApiError(error)) return {}

  const body = error.response?.data
  if (body?.fields) return body.fields

  const fromList: Record<string, string> = {}
  for (const entry of body?.errors ?? []) {
    if (entry.field) fromList[entry.field] = entry.message
  }
  return fromList
}
