import { createCrudHandlers } from '../crud'
import { db } from '../db'
import type { Vehicle } from '@/types/models'

export const vehiclesHandlers = createCrudHandlers<Vehicle>({
  path: 'vehicles',
  entity: 'Vehicle',
  idPrefix: 'veh',
  collection: () => db.vehicles,
  searchFields: ['plateNumber', 'make', 'model'],
  requiredFields: ['plateNumber', 'make', 'model', 'year', 'type', 'capacityKg', 'status'],
  defaultSort: { by: 'createdAt', dir: 'desc' },

  filter: (vehicle, params) => {
    const status = params.get('status')
    const type = params.get('type')
    if (status && vehicle.status !== status) return false
    if (type && vehicle.type !== type) return false
    return true
  },

  validate: (body, id, collection) => {
    const errors: Record<string, string> = {}
    const plate = String(body.plateNumber ?? '').trim()

    const duplicate = collection.some(
      (vehicle) => vehicle.id !== id && vehicle.plateNumber.toLowerCase() === plate.toLowerCase(),
    )
    if (plate && duplicate) {
      errors.plateNumber = 'A vehicle with this plate number already exists.'
    }

    const year = Number(body.year)
    if (year < 1990 || year > new Date().getFullYear() + 1) {
      errors.year = `Year must be between 1990 and ${new Date().getFullYear() + 1}.`
    }

    if (Number(body.capacityKg) <= 0) {
      errors.capacityKg = 'Capacity must be greater than zero.'
    }

    if (Number(body.odometerKm) < 0) {
      errors.odometerKm = 'Odometer cannot be negative.'
    }

    return errors
  },

  prepare: (body) => ({
    ...body,
    year: Number(body.year),
    capacityKg: Number(body.capacityKg),
    odometerKm: Number(body.odometerKm ?? 0),
  }),

  guardDelete: (vehicle) =>
    db.trips.some(
      (trip) =>
        trip.vehicleId === vehicle.id &&
        (trip.status === 'pending' || trip.status === 'in_transit'),
    )
      ? 'This vehicle is assigned to an active trip and cannot be deleted.'
      : null,
})
