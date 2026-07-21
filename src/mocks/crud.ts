import { HttpResponse, http, type RequestHandler } from 'msw'
import { nextId, persist } from './db'
import {
  API,
  errorResponse,
  matchesSearch,
  notFound,
  ok,
  okWithMessage,
  paginate,
  param,
  requireFields,
  searchParams,
  sortRecords,
  validationError,
  withAuth,
} from './utils'

type Body = Record<string, unknown>

export interface CrudConfig<T extends { id: string; createdAt: string }> {
  path: string
  entity: string
  idPrefix: string
  collection: () => T[]
  searchFields: (keyof T)[]
  requiredFields: string[]
  filter?: (record: T, params: URLSearchParams) => boolean
  validate?: (body: Body, id: string | null, collection: T[]) => Record<string, string>
  prepare?: (body: Body, existing: T | null) => Body
  serialize?: (record: T) => unknown
  guardDelete?: (record: T) => string | null
  defaultSort?: { by: string; dir: 'asc' | 'desc' }
}

export function createCrudHandlers<T extends { id: string; createdAt: string }>(
  config: CrudConfig<T>,
): RequestHandler[] {
  const base = `${API}/${config.path}`
  const shape = (record: T) => (config.serialize ? config.serialize(record) : record)

  const runValidation = (body: Body, id: string | null): Record<string, string> => ({
    ...requireFields(body, config.requiredFields),
    ...(config.validate?.(body, id, config.collection()) ?? {}),
  })

  return [
    http.get(
      base,
      withAuth(({ request }) => {
        const params = searchParams(request)
        const search = params.get('search') ?? ''

        let records = config
          .collection()
          .filter((record) => matchesSearch(record, search, config.searchFields))

        const extraFilter = config.filter
        if (extraFilter) {
          records = records.filter((record) => extraFilter(record, params))
        }

        records = sortRecords(
          records,
          params.get('sortBy') ?? config.defaultSort?.by ?? null,
          params.get('sortDir') ?? config.defaultSort?.dir ?? null,
        )

        const page = paginate(records, params)
        return ok(page.data.map(shape), page.meta)
      }),
    ),

    http.get(
      `${base}/:id`,
      withAuth(({ params }) => {
        const record = config.collection().find((entry) => entry.id === param(params.id))
        return record ? ok(shape(record)) : notFound(config.entity)
      }),
    ),

    http.post(
      base,
      withAuth(async ({ request }) => {
        const body = (await request.json()) as Body

        const errors = runValidation(body, null)
        if (Object.keys(errors).length > 0) return validationError(errors)

        const collection = config.collection()
        const record = {
          ...(config.prepare?.(body, null) ?? body),
          id: nextId(config.idPrefix, collection),
          createdAt: new Date().toISOString(),
        } as T

        collection.unshift(record)
        persist()

        return okWithMessage(shape(record), `${config.entity} created successfully.`, 201)
      }),
    ),

    http.put(
      `${base}/:id`,
      withAuth(async ({ request, params }) => {
        const id = param(params.id)
        const collection = config.collection()
        const index = collection.findIndex((entry) => entry.id === id)
        if (index === -1) return notFound(config.entity)

        const body = (await request.json()) as Body
        const errors = runValidation(body, id)
        if (Object.keys(errors).length > 0) return validationError(errors)

        const existing = collection[index]!
        const updated = {
          ...existing,
          ...(config.prepare?.(body, existing) ?? body),
          id: existing.id,
          createdAt: existing.createdAt,
        } as T

        collection[index] = updated
        persist()

        return okWithMessage(shape(updated), `${config.entity} updated successfully.`)
      }),
    ),

    http.delete(
      `${base}/:id`,
      withAuth(({ params }) => {
        const id = param(params.id)
        const collection = config.collection()
        const index = collection.findIndex((entry) => entry.id === id)
        if (index === -1) return notFound(config.entity)

        const blocked = config.guardDelete?.(collection[index]!)
        if (blocked) return errorResponse(409, blocked)

        collection.splice(index, 1)
        persist()

        return HttpResponse.json({ message: { message: `${config.entity} deleted successfully.` } })
      }),
    ),
  ]
}
