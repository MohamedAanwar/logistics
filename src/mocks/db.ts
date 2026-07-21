import { faker } from '@faker-js/faker'
import type { Client, Driver, ShipmentType, Trip, User, Vehicle } from '@/types/models'
import { DEMO_CREDENTIALS } from '@/utils/constants'
import { seedClients } from './data/clients'
import { seedDrivers } from './data/drivers'
import { seedShipmentTypes } from './data/shipmentTypes'
import { seedTrips } from './data/trips'
import { seedVehicles } from './data/vehicles'

export interface MockUser extends User {
  password: string
}

export interface Database {
  users: MockUser[]
  clients: Client[]
  vehicles: Vehicle[]
  drivers: Driver[]
  shipmentTypes: ShipmentType[]
  trips: Trip[]
}

const USERS: MockUser[] = [
  {
    id: 'usr_0001',
    name: 'Mohamed Anwar',
    email: DEMO_CREDENTIALS.email,
    password: DEMO_CREDENTIALS.password,
    role: 'admin',
    avatarColor: '#1d4ed8',
  },
  {
    id: 'usr_0002',
    name: 'Mohamed Ali',
    email: 'dispatcher@logistics.test',
    password: DEMO_CREDENTIALS.password,
    role: 'dispatcher',
    avatarColor: '#0f766e',
  },
]

const STORAGE_KEY = 'logistics.mockdb'
const SCHEMA_VERSION = 3

function buildSeed(): Database {
  faker.seed(20_240_615)

  const clients = seedClients()
  const vehicles = seedVehicles()
  const drivers = seedDrivers(vehicles)
  const shipmentTypes = seedShipmentTypes()
  const trips = seedTrips(clients, drivers, vehicles, shipmentTypes)

  return { users: USERS, clients, vehicles, drivers, shipmentTypes, trips }
}

function loadPersisted(): Database | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { version: number; data: Database }
    if (parsed.version !== SCHEMA_VERSION) return null
    return { ...parsed.data, users: USERS }
  } catch {
    return null
  }
}

export function persist(): void {
  try {
    const { users: _users, ...persistable } = db
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, data: persistable }),
    )
  } catch {
  }
}

export const db: Database = loadPersisted() ?? buildSeed()

export function resetDb(): void {
  Object.assign(db, buildSeed())
  persist()
}

export function nextId(prefix: string, existing: { id: string }[]): string {
  const highest = existing.reduce((max, record) => {
    const numeric = Number(record.id.split('_')[1] ?? 0)
    return Number.isNaN(numeric) ? max : Math.max(max, numeric)
  }, 0)
  return `${prefix}_${String(highest + 1).padStart(4, '0')}`
}
