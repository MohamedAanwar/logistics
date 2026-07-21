import { faker } from '@faker-js/faker'
import type {
  Client,
  Driver,
  ShipmentType,
  Trip,
  TripStatus,
  Vehicle,
} from '@/types/models'
import { calculatePrice } from '../pricing'

const ROUTE_CITIES = [
  'Cairo',
  'Alexandria',
  'Suez',
  'Port Said',
  'Aswan',
  'Luxor',
  'Hurghada',
  'Tanta',
  'Mansoura',
  'Ismailia',
] as const

function statusForDate(scheduledAt: Date): TripStatus {
  const now = Date.now()
  if (scheduledAt.getTime() > now) {
    return faker.helpers.weightedArrayElement([
      { weight: 8, value: 'pending' },
      { weight: 1, value: 'cancelled' },
    ])
  }
  return faker.helpers.weightedArrayElement([
    { weight: 7, value: 'delivered' },
    { weight: 2, value: 'in_transit' },
    { weight: 1, value: 'cancelled' },
  ])
}

function pickRoute(): { origin: string; destination: string } {
  const [origin, destination] = faker.helpers.arrayElements(ROUTE_CITIES, 2)
  return { origin: origin ?? 'Cairo', destination: destination ?? 'Alexandria' }
}

export function seedTrips(
  clients: Client[],
  drivers: Driver[],
  vehicles: Vehicle[],
  shipmentTypes: ShipmentType[],
  count = 96,
): Trip[] {
  const bookable = shipmentTypes.filter((type) => type.active)

  return Array.from({ length: count }, (_, index) => {
    const shipmentType = faker.helpers.arrayElement(bookable)
    const vehicle = faker.helpers.arrayElement(vehicles)
    const distanceKm = faker.number.int({ min: 40, max: 1_400 })
    const weightKg = faker.number.int({
      min: 100,
      max: Math.max(200, Math.floor(vehicle.capacityKg * 0.9)),
      multipleOf: 10,
    })
    const priority = faker.helpers.weightedArrayElement([
      { weight: 3, value: 'standard' as const },
      { weight: 1, value: 'express' as const },
    ])

    const scheduledAt = faker.date.between({
      from: faker.date.past({ years: 1 }),
      to: faker.date.soon({ days: 45 }),
    })
    const { origin, destination } = pickRoute()

    return {
      id: `trp_${String(index + 1).padStart(4, '0')}`,
      reference: `TRP-${scheduledAt.getFullYear()}-${String(index + 1).padStart(4, '0')}`,
      clientId: faker.helpers.arrayElement(clients).id,
      driverId: faker.helpers.arrayElement(drivers).id,
      vehicleId: vehicle.id,
      shipmentTypeId: shipmentType.id,
      origin,
      destination,
      distanceKm,
      weightKg,
      priority,
      scheduledAt: scheduledAt.toISOString(),
      status: statusForDate(scheduledAt),
      notes: faker.datatype.boolean({ probability: 0.35 }) ? faker.lorem.sentence() : '',
      price: calculatePrice(shipmentType, distanceKm, weightKg, priority),
      createdAt: faker.date.past({ years: 1 }).toISOString(),
    }
  }).sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))
}
