import { createCrudHandlers } from '../crud'
import { db } from '../db'
import type { Client } from '@/types/models'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const clientsHandlers = createCrudHandlers<Client>({
  path: 'clients',
  entity: 'Client',
  idPrefix: 'cli',
  collection: () => db.clients,
  searchFields: ['name', 'contactPerson', 'email', 'phone', 'city'],
  requiredFields: ['name', 'contactPerson', 'email', 'phone', 'city', 'status'],
  defaultSort: { by: 'createdAt', dir: 'desc' },

  filter: (client, params) => {
    const status = params.get('status')
    const city = params.get('city')
    if (status && client.status !== status) return false
    if (city && client.city !== city) return false
    return true
  },

  validate: (body, id, collection) => {
    const errors: Record<string, string> = {}
    const email = String(body.email ?? '').trim()

    if (email && !EMAIL_PATTERN.test(email)) {
      errors.email = 'Enter a valid email address.'
    }

    const duplicate = collection.some(
      (client) => client.id !== id && client.email.toLowerCase() === email.toLowerCase(),
    )
    if (email && duplicate) {
      errors.email = 'Another client already uses this email address.'
    }

    return errors
  },

  guardDelete: (client) =>
    db.trips.some((trip) => trip.clientId === client.id)
      ? 'This client has trips booked and cannot be deleted.'
      : null,
})
