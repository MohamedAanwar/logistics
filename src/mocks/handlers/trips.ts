import { http } from 'msw'
import { createCrudHandlers } from '../crud'
import { db } from '../db'
import { calculatePrice } from '../pricing'
import { API, latency, ok, validationError, withAuth } from '../utils'
import type { PricePreviewPayload, Trip, TripPriority } from '@/types/models'

function serializeTrip(trip: Trip) {
  return {
    ...trip,
    client: db.clients.find((client) => client.id === trip.clientId) ?? null,
    driver: db.drivers.find((driver) => driver.id === trip.driverId) ?? null,
    vehicle: db.vehicles.find((vehicle) => vehicle.id === trip.vehicleId) ?? null,
    shipmentType: db.shipmentTypes.find((type) => type.id === trip.shipmentTypeId) ?? null,
  }
}

function validateTrip(body: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {}

  const client = db.clients.find((entry) => entry.id === body.clientId)
  const driver = db.drivers.find((entry) => entry.id === body.driverId)
  const vehicle = db.vehicles.find((entry) => entry.id === body.vehicleId)
  const shipmentType = db.shipmentTypes.find((entry) => entry.id === body.shipmentTypeId)

  if (!client) errors.clientId = 'Select a valid client.'
  if (!driver) errors.driverId = 'Select a valid driver.'
  if (!vehicle) errors.vehicleId = 'Select a valid vehicle.'
  if (!shipmentType) errors.shipmentTypeId = 'Select a valid shipment type.'
  if (shipmentType && !shipmentType.active) {
    errors.shipmentTypeId = 'This shipment type is no longer available.'
  }

  const distanceKm = Number(body.distanceKm)
  if (!(distanceKm > 0)) errors.distanceKm = 'Distance must be greater than zero.'

  const weightKg = Number(body.weightKg)
  if (!(weightKg > 0)) errors.weightKg = 'Weight must be greater than zero.'

  if (vehicle && weightKg > vehicle.capacityKg) {
    errors.weightKg = `Exceeds the vehicle capacity of ${vehicle.capacityKg} kg.`
  }

  if (shipmentType?.requiresRefrigeration && vehicle && vehicle.type !== 'refrigerated') {
    errors.vehicleId = 'This shipment type requires a refrigerated vehicle.'
  }

  if (String(body.origin ?? '').trim() === String(body.destination ?? '').trim()) {
    errors.destination = 'Destination must differ from the origin.'
  }

  const scheduledAt = new Date(String(body.scheduledAt ?? ''))
  if (Number.isNaN(scheduledAt.getTime())) {
    errors.scheduledAt = 'Enter a valid schedule date.'
  }

  return errors
}

function nextReference(): string {
  const year = new Date().getFullYear()
  const sequence = db.trips.length + 1
  return `TRP-${year}-${String(sequence).padStart(4, '0')}`
}

const crudHandlers = createCrudHandlers<Trip>({
  path: 'trips',
  entity: 'Trip',
  idPrefix: 'trp',
  collection: () => db.trips,
  searchFields: ['reference', 'origin', 'destination'],
  requiredFields: [
    'clientId',
    'driverId',
    'vehicleId',
    'shipmentTypeId',
    'origin',
    'destination',
    'distanceKm',
    'weightKg',
    'priority',
    'scheduledAt',
    'status',
  ],
  defaultSort: { by: 'scheduledAt', dir: 'desc' },
  serialize: serializeTrip,

  filter: (trip, params) => {
    const status = params.get('status')
    const clientId = params.get('clientId')
    const priority = params.get('priority')
    const dateFrom = params.get('dateFrom')
    const dateTo = params.get('dateTo')

    if (status && trip.status !== status) return false
    if (clientId && trip.clientId !== clientId) return false
    if (priority && trip.priority !== priority) return false
    if (dateFrom && trip.scheduledAt < dateFrom) return false
    if (dateTo && trip.scheduledAt > `${dateTo.slice(0, 10)}T23:59:59.999Z`) return false

    return true
  },

  validate: (body) => validateTrip(body),

  prepare: (body, existing) => {
    const shipmentType = db.shipmentTypes.find((entry) => entry.id === body.shipmentTypeId)!
    const distanceKm = Number(body.distanceKm)
    const weightKg = Number(body.weightKg)
    const priority = body.priority as TripPriority

    return {
      ...body,
      distanceKm,
      weightKg,
      reference: existing?.reference ?? nextReference(),
      // Price is always recalculated server-side; any price in the payload is
      // ignored, so a tampered client cannot set its own total.
      price: calculatePrice(shipmentType, distanceKm, weightKg, priority),
    }
  },
})

const pricePreviewHandler = http.post(
  `${API}/trips/price-preview`,
  withAuth(async ({ request }) => {
    await latency()

    const body = (await request.json()) as Partial<PricePreviewPayload>
    const shipmentType = db.shipmentTypes.find((entry) => entry.id === body.shipmentTypeId)

    if (!shipmentType) {
      return validationError({ shipmentTypeId: 'Select a shipment type to see a price.' })
    }

    const distanceKm = Number(body.distanceKm)
    const weightKg = Number(body.weightKg)

    if (!(distanceKm > 0) || !(weightKg > 0)) {
      return validationError({
        ...(distanceKm > 0 ? {} : { distanceKm: 'Distance must be greater than zero.' }),
        ...(weightKg > 0 ? {} : { weightKg: 'Weight must be greater than zero.' }),
      })
    }

    return ok(calculatePrice(shipmentType, distanceKm, weightKg, body.priority ?? 'standard'))
  }),
)

export const tripsHandlers = [pricePreviewHandler, ...crudHandlers]
