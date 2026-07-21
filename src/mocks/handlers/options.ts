import { http } from 'msw'
import { db } from '../db'
import { API, ok, withAuth } from '../utils'

export const optionsHandlers = [
  http.get(
    `${API}/options`,
    withAuth(() =>
      ok({
        clients: db.clients
          .filter((client) => client.status === 'active')
          .map((client) => ({ id: client.id, label: client.name })),

        drivers: db.drivers
          .filter((driver) => driver.status !== 'off_duty')
          .map((driver) => ({ id: driver.id, label: driver.name })),

        vehicles: db.vehicles
          .filter((vehicle) => vehicle.status !== 'maintenance')
          .map((vehicle) => ({
            id: vehicle.id,
            label: `${vehicle.plateNumber} — ${vehicle.make} ${vehicle.model}`,
            type: vehicle.type,
            capacityKg: vehicle.capacityKg,
          })),

        shipmentTypes: db.shipmentTypes
          .filter((type) => type.active)
          .map((type) => ({
            id: type.id,
            label: type.name,
            requiresRefrigeration: type.requiresRefrigeration,
          })),

        cities: [...new Set(db.clients.map((client) => client.city))].sort(),
      }),
    ),
  ),
]
