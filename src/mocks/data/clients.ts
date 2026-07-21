import { faker } from '@faker-js/faker'
import type { Client } from '@/types/models'

const CITIES = [
  'Cairo',
  'Alexandria',
  'Giza',
  'Dubai',
  'Riyadh',
  'Amman',
  'Doha',
  'Kuwait City',
] as const

export function seedClients(count = 34): Client[] {
  return Array.from({ length: count }, (_, index) => {
    const name = faker.company.name()
    return {
      id: `cli_${String(index + 1).padStart(4, '0')}`,
      name,
      contactPerson: faker.person.fullName(),
      email: faker.internet.email({ provider: 'example.com' }).toLowerCase(),
      phone: faker.phone.number({ style: 'international' }),
      address: faker.location.streetAddress(),
      city: faker.helpers.arrayElement(CITIES),
      status: faker.datatype.boolean({ probability: 0.82 }) ? 'active' : 'inactive',
      createdAt: faker.date.past({ years: 2 }).toISOString(),
    }
  })
}
