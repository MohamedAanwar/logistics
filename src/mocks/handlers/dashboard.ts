import { http } from 'msw'
import { db } from '../db'
import { API, ok, withAuth } from '../utils'
import { TRIP_STATUSES, type TripStatus } from '@/types/models'

const MONTHS_OF_HISTORY = 6

function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

function lastMonths(count: number): string[] {
  const now = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  })
}

export const dashboardHandlers = [
  http.get(
    `${API}/dashboard/summary`,
    withAuth(() => {
      const { clients, vehicles, drivers, trips, shipmentTypes } = db

      const tripsByStatus = TRIP_STATUSES.reduce(
        (acc, status) => {
          acc[status] = trips.filter((trip) => trip.status === status).length
          return acc
        },
        {} as Record<TripStatus, number>,
      )

      const deliveredTrips = trips.filter((trip) => trip.status === 'delivered')
      const revenueTotal = deliveredTrips.reduce((sum, trip) => sum + trip.price.total, 0)

      const revenueByMonth = new Map<string, number>()
      for (const trip of deliveredTrips) {
        const key = monthKey(trip.scheduledAt)
        revenueByMonth.set(key, (revenueByMonth.get(key) ?? 0) + trip.price.total)
      }

      const activeVehicles = vehicles.filter((vehicle) => vehicle.status === 'in_transit').length

      return ok({
        totals: {
          clients: clients.length,
          vehicles: vehicles.length,
          drivers: drivers.length,
          trips: trips.length,
          shipmentTypes: shipmentTypes.length,
        },
        revenue: {
          total: Math.round(revenueTotal * 100) / 100,
          currency: 'USD',
        },
        tripsByStatus,
        fleetUtilisation:
          vehicles.length > 0 ? Math.round((activeVehicles / vehicles.length) * 100) : 0,
        driversAvailable: drivers.filter((driver) => driver.status === 'available').length,
        monthlyRevenue: lastMonths(MONTHS_OF_HISTORY).map((month) => ({
          month,
          total: Math.round((revenueByMonth.get(month) ?? 0) * 100) / 100,
        })),
        recentTrips: [...trips]
          .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))
          .slice(0, 5)
          .map((trip) => ({
            ...trip,
            client: db.clients.find((client) => client.id === trip.clientId) ?? null,
            driver: db.drivers.find((driver) => driver.id === trip.driverId) ?? null,
            vehicle: db.vehicles.find((vehicle) => vehicle.id === trip.vehicleId) ?? null,
            shipmentType: db.shipmentTypes.find((type) => type.id === trip.shipmentTypeId) ?? null,
          })),
      })
    }),
  ),
]
