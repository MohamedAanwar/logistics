import type { ListParams } from './common'

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'dispatcher'
  avatarColor: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export const CLIENT_STATUSES = ['active', 'inactive'] as const
export type ClientStatus = (typeof CLIENT_STATUSES)[number]

export interface Client {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  address: string
  city: string
  status: ClientStatus
  createdAt: string
}

export type ClientInput = Omit<Client, 'id' | 'createdAt'>

export interface ClientFilters extends ListParams {
  status?: ClientStatus | ''
  city?: string
}

export const VEHICLE_TYPES = ['truck', 'van', 'trailer', 'refrigerated'] as const
export type VehicleType = (typeof VEHICLE_TYPES)[number]

export const VEHICLE_STATUSES = ['available', 'in_transit', 'maintenance'] as const
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number]

export interface Vehicle {
  id: string
  plateNumber: string
  make: string
  model: string
  year: number
  type: VehicleType
  capacityKg: number
  odometerKm: number
  status: VehicleStatus
  createdAt: string
}

export type VehicleInput = Omit<Vehicle, 'id' | 'createdAt'>

export interface VehicleFilters extends ListParams {
  status?: VehicleStatus | ''
  type?: VehicleType | ''
}

export const DRIVER_STATUSES = ['available', 'on_trip', 'off_duty'] as const
export type DriverStatus = (typeof DRIVER_STATUSES)[number]

export interface Driver {
  id: string
  name: string
  email: string
  phone: string
  licenseNumber: string
  licenseExpiry: string
  status: DriverStatus
  vehicleId: string | null
  createdAt: string
}

export type DriverInput = Omit<Driver, 'id' | 'createdAt'>

export interface DriverFilters extends ListParams {
  status?: DriverStatus | ''
}

export interface ShipmentType {
  id: string
  name: string
  description: string
  basePrice: number
  pricePerKm: number
  pricePerKg: number
  requiresRefrigeration: boolean
  active: boolean
  createdAt: string
}

export type ShipmentTypeInput = Omit<ShipmentType, 'id' | 'createdAt'>

export interface ShipmentTypeFilters extends ListParams {
  active?: 'true' | 'false' | ''
}

export const TRIP_STATUSES = ['pending', 'in_transit', 'delivered', 'cancelled'] as const
export type TripStatus = (typeof TRIP_STATUSES)[number]

export const TRIP_PRIORITIES = ['standard', 'express'] as const
export type TripPriority = (typeof TRIP_PRIORITIES)[number]

export interface PriceBreakdown {
  basePrice: number
  distanceCost: number
  weightCost: number
  priorityCost: number
  refrigerationCost: number
  subtotal: number
  tax: number
  total: number
  currency: string
}

export interface Trip {
  id: string
  reference: string
  clientId: string
  driverId: string
  vehicleId: string
  shipmentTypeId: string
  origin: string
  destination: string
  distanceKm: number
  weightKg: number
  priority: TripPriority
  scheduledAt: string
  status: TripStatus
  notes: string
  price: PriceBreakdown
  createdAt: string
}

export interface TripDetail extends Trip {
  client: Client | null
  driver: Driver | null
  vehicle: Vehicle | null
  shipmentType: ShipmentType | null
}

export type TripInput = Omit<Trip, 'id' | 'reference' | 'price' | 'createdAt'>

export type PricePreviewPayload = Pick<
  Trip,
  'shipmentTypeId' | 'distanceKm' | 'weightKg' | 'priority'
>

export interface TripFilters extends ListParams {
  status?: TripStatus | ''
  clientId?: string
  dateFrom?: string
  dateTo?: string
}

export interface DashboardSummary {
  totals: {
    clients: number
    vehicles: number
    drivers: number
    trips: number
    shipmentTypes: number
  }
  revenue: {
    total: number
    currency: string
  }
  tripsByStatus: Record<TripStatus, number>
  fleetUtilisation: number
  driversAvailable: number
  monthlyRevenue: { month: string; total: number }[]
  recentTrips: TripDetail[]
}
