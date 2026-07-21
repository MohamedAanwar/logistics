import { faker } from '@faker-js/faker'
import type { Driver, Vehicle } from '@/types/models'

export function seedDrivers(vehicles: Vehicle[], count = 22): Driver[] {
  const unassigned = faker.helpers.shuffle(vehicles.map((vehicle) => vehicle.id))

  return Array.from({ length: count }, (_, index) => ({
    id: `drv_${String(index + 1).padStart(4, '0')}`,
    name: faker.person.fullName(),
    email: faker.internet.email({ provider: 'example.com' }).toLowerCase(),
    phone: faker.phone.number({ style: 'international' }),
    licenseNumber: faker.string.alphanumeric({ length: 9, casing: 'upper' }),
    licenseExpiry: faker.date.future({ years: 4 }).toISOString(),
    status: faker.helpers.weightedArrayElement([
      { weight: 5, value: 'available' },
      { weight: 4, value: 'on_trip' },
      { weight: 2, value: 'off_duty' },
    ]),
    vehicleId: index < unassigned.length ? (unassigned[index] ?? null) : null,
    createdAt: faker.date.past({ years: 3 }).toISOString(),
  }))
}
