export interface TripFormValues {
  clientId: string
  driverId: string
  vehicleId: string
  shipmentTypeId: string
  origin: string
  destination: string
  distanceKm: number | ''
  weightKg: number | ''
  priority: string
  scheduledAt: string
  status: string
  notes: string
}

export const EMPTY_TRIP: TripFormValues = {
  clientId: '',
  driverId: '',
  vehicleId: '',
  shipmentTypeId: '',
  origin: '',
  destination: '',
  distanceKm: '',
  weightKg: '',
  priority: 'standard',
  scheduledAt: '',
  status: 'pending',
  notes: '',
}
