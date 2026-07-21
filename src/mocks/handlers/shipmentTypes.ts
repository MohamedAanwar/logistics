import { createCrudHandlers } from '../crud'
import { db } from '../db'
import type { ShipmentType } from '@/types/models'

function validateRate(value: unknown, label: string): string | null {
  const numeric = Number(value)
  if (Number.isNaN(numeric)) return `${label} must be a number.`
  if (numeric < 0) return `${label} cannot be negative.`
  return null
}

export const shipmentTypesHandlers = createCrudHandlers<ShipmentType>({
  path: 'shipment-types',
  entity: 'Shipment type',
  idPrefix: 'shp',
  collection: () => db.shipmentTypes,
  searchFields: ['name', 'description'],
  requiredFields: ['name', 'basePrice', 'pricePerKm', 'pricePerKg'],
  defaultSort: { by: 'name', dir: 'asc' },

  filter: (shipmentType, params) => {
    const active = params.get('active')
    if (!active) return true
    return String(shipmentType.active) === active
  },

  validate: (body, id, collection) => {
    const errors: Record<string, string> = {}
    const name = String(body.name ?? '').trim()

    if (
      name &&
      collection.some(
        (shipmentType) =>
          shipmentType.id !== id && shipmentType.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      errors.name = 'A shipment type with this name already exists.'
    }

    const rateErrors: [string, string | null][] = [
      ['basePrice', validateRate(body.basePrice, 'Base price')],
      ['pricePerKm', validateRate(body.pricePerKm, 'Price per km')],
      ['pricePerKg', validateRate(body.pricePerKg, 'Price per kg')],
    ]
    for (const [field, message] of rateErrors) {
      if (message) errors[field] = message
    }

    return errors
  },

  prepare: (body) => ({
    ...body,
    basePrice: Number(body.basePrice),
    pricePerKm: Number(body.pricePerKm),
    pricePerKg: Number(body.pricePerKg),
    requiresRefrigeration: Boolean(body.requiresRefrigeration),
    active: Boolean(body.active),
  }),

  guardDelete: (shipmentType) =>
    db.trips.some((trip) => trip.shipmentTypeId === shipmentType.id)
      ? 'This shipment type is used by existing trips and cannot be deleted.'
      : null,
})
