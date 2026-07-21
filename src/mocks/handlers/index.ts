import { authHandlers } from './auth'
import { clientsHandlers } from './clients'
import { dashboardHandlers } from './dashboard'
import { driversHandlers } from './drivers'
import { optionsHandlers } from './options'
import { shipmentTypesHandlers } from './shipmentTypes'
import { tripsHandlers } from './trips'
import { vehiclesHandlers } from './vehicles'

export const handlers = [
  ...authHandlers,
  ...dashboardHandlers,
  ...optionsHandlers,
  ...clientsHandlers,
  ...vehiclesHandlers,
  ...driversHandlers,
  ...shipmentTypesHandlers,
  ...tripsHandlers,
]
