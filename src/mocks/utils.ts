import { HttpResponse, delay, type HttpResponseResolver, type PathParams } from 'msw'
import type { PageMeta } from '@/types/common'
import { env } from '@/utils/env'
import { db, type MockUser } from './db'

export const API = env.apiBaseUrl.replace(/\/$/, '')

export async function latency(): Promise<void> {
  if (env.mockLatencyMs > 0) {
    await delay(env.mockLatencyMs)
  }
}

export function ok<T>(data: T, meta?: PageMeta) {
  return HttpResponse.json({ data, ...(meta ? { meta } : {}) })
}

export function okWithMessage<T>(data: T, message: string, status = 200) {
  return HttpResponse.json({ data, message: { message } }, { status })
}

export function errorResponse(status: number, message: string) {
  return HttpResponse.json({ error: { message } }, { status })
}

export const notFound = (entity: string) => errorResponse(404, `${entity} was not found.`)

export function validationError(fields: Record<string, string>) {
  return HttpResponse.json(
    {
      error: { message: 'Please correct the highlighted fields.' },
      errors: Object.entries(fields).map(([field, message]) => ({ field, message })),
      fields,
    },
    { status: 422 },
  )
}

export function issueToken(userId: string): string {
  return btoa(JSON.stringify({ sub: userId, iat: Date.now() }))
}

export function currentUser(request: Request): MockUser | null {
  const header = request.headers.get('Authorization')
  if (!header?.startsWith('Bearer ')) return null

  try {
    const { sub } = JSON.parse(atob(header.slice(7))) as { sub?: string }
    return db.users.find((user) => user.id === sub) ?? null
  } catch {
    return null
  }
}

export function withAuth<P extends PathParams>(
  resolver: (
    info: Parameters<HttpResponseResolver<P>>[0],
    user: MockUser,
  ) => Response | Promise<Response>,
): HttpResponseResolver<P> {
  return async (info) => {
    await latency()

    const user = currentUser(info.request)
    if (!user) {
      return errorResponse(401, 'Your session has expired. Please sign in again.')
    }

    return resolver(info, user)
  }
}

export function param(value: string | readonly string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : String(value ?? '')
}

export function searchParams(request: Request): URLSearchParams {
  return new URL(request.url).searchParams
}

export function matchesSearch<T>(record: T, term: string, fields: (keyof T)[]): boolean {
  if (!term) return true
  const needle = term.trim().toLowerCase()
  return fields.some((field) =>
    String(record[field] ?? '')
      .toLowerCase()
      .includes(needle),
  )
}

export function sortRecords<T>(records: T[], sortBy: string | null, sortDir: string | null): T[] {
  if (!sortBy) return records
  const direction = sortDir === 'desc' ? -1 : 1

  return [...records].sort((a, b) => {
    const left = (a as Record<string, unknown>)[sortBy]
    const right = (b as Record<string, unknown>)[sortBy]

    if (typeof left === 'number' && typeof right === 'number') {
      return (left - right) * direction
    }
    return String(left ?? '').localeCompare(String(right ?? '')) * direction
  })
}

const DEFAULT_PAGE_SIZE = 10

export function paginate<T>(records: T[], params: URLSearchParams): { data: T[]; meta: PageMeta } {
  const pageSize = Math.max(1, Number(params.get('pageSize')) || DEFAULT_PAGE_SIZE)
  const total = records.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), totalPages)
  const start = (page - 1) * pageSize

  return {
    data: records.slice(start, start + pageSize),
    meta: { page, pageSize, total, totalPages },
  }
}

export function requireFields(body: Record<string, unknown>, fields: string[]) {
  const errors: Record<string, string> = {}
  for (const field of fields) {
    const value = body[field]
    if (value === undefined || value === null || String(value).trim() === '') {
      errors[field] = 'This field is required.'
    }
  }
  return errors
}
