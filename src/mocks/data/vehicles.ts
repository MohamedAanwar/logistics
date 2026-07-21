import { faker } from '@faker-js/faker'
import { VEHICLE_TYPES, type Vehicle, type VehicleType } from '@/types/models'

const CAPACITY_BY_TYPE: Record<VehicleType, [number, number]> = {
  van: [800, 1800],
  truck: [3000, 12000],
  trailer: [15000, 30000],
  refrigerated: [2000, 9000],
}

export function seedVehicles(count = 26): Vehicle[] {
  return Array.from({ length: count }, (_, index) => {
    const type = faker.helpers.arrayElement(VEHICLE_TYPES)
    const [minCapacity, maxCapacity] = CAPACITY_BY_TYPE[type]

    return {
      id: `veh_${String(index + 1).padStart(4, '0')}`,
      plateNumber: `${faker.string.alpha({ length: 3, casing: 'upper' })}-${faker.string.numeric(4)}`,
      make: faker.vehicle.manufacturer(),
      model: faker.vehicle.model(),
      year: faker.number.int({ min: 2014, max: 2025 }),
      type,
      capacityKg: faker.number.int({ min: minCapacity, max: maxCapacity, multipleOf: 50 }),
      odometerKm: faker.number.int({ min: 5_000, max: 480_000 }),
      status: faker.helpers.weightedArrayElement([
        { weight: 6, value: 'available' },
        { weight: 3, value: 'in_transit' },
        { weight: 1, value: 'maintenance' },
      ]),
      createdAt: faker.date.past({ years: 3 }).toISOString(),
    }
  })
}
