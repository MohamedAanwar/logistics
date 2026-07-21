import { createCrudHandlers } from '../crud'
import { db } from '../db'
import type { Driver } from '@/types/models'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const driversHandlers = createCrudHandlers<Driver>({
  path: 'drivers',
  entity: 'Driver',
  idPrefix: 'drv',
  collection: () => db.drivers,
  searchFields: ['name', 'email', 'phone', 'licenseNumber'],
  requiredFields: ['name', 'email', 'phone', 'licenseNumber', 'licenseExpiry', 'status'],
  defaultSort: { by: 'createdAt', dir: 'desc' },

  filter: (driver, params) => {
    const status = params.get('status')
    return !status || driver.status === status
  },

  validate: (body, id, collection) => {
    const errors: Record<string, string> = {}
    const email = String(body.email ?? '').trim()
    const license = String(body.licenseNumber ?? '').trim()

    if (email && !EMAIL_PATTERN.test(email)) {
      errors.email = 'Enter a valid email address.'
    }

    if (
      license &&
      collection.some(
        (driver) =>
          driver.id !== id && driver.licenseNumber.toLowerCase() === license.toLowerCase(),
      )
    ) {
      errors.licenseNumber = 'Another driver already has this license number.'
    }

    const expiry = new Date(String(body.licenseExpiry ?? ''))
    if (!Number.isNaN(expiry.getTime()) && expiry.getTime() < Date.now()) {
      errors.licenseExpiry = 'License expiry must be in the future.'
    }

    return errors
  },

  prepare: (body) => ({
    ...body,
    vehicleId: body.vehicleId ? String(body.vehicleId) : null,
  }),

  guardDelete: (driver) =>
    db.trips.some(
      (trip) =>
        trip.driverId === driver.id && (trip.status === 'pending' || trip.status === 'in_transit'),
    )
      ? 'This driver is assigned to an active trip and cannot be deleted.'
      : null,
})
