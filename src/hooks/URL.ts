const hostname = window.location.hostname
const isLocal = hostname === 'localhost' || hostname === '127.0.0.1'

const BASE_DOMAIN = isLocal ? '' : (import.meta.env.VITE_API_DOMAIN ?? '')

export const BaseURL = `${BASE_DOMAIN}${import.meta.env.VITE_API_BASE_PATH ?? '/api'}`

export const loginURL = `${BaseURL}/auth/login`
export const logoutURL = `${BaseURL}/auth/logout`
export const meURL = `${BaseURL}/auth/me`

export const dashboardSummaryURL = `${BaseURL}/dashboard/summary`

export const clientsURL = `${BaseURL}/clients`
export const clientURL = (id: string) => `${BaseURL}/clients/${id}`

export const vehiclesURL = `${BaseURL}/vehicles`
export const vehicleURL = (id: string) => `${BaseURL}/vehicles/${id}`

export const driversURL = `${BaseURL}/drivers`
export const driverURL = (id: string) => `${BaseURL}/drivers/${id}`

export const shipmentTypesURL = `${BaseURL}/shipment-types`
export const shipmentTypeURL = (id: string) => `${BaseURL}/shipment-types/${id}`

export const tripsURL = `${BaseURL}/trips`
export const tripURL = (id: string) => `${BaseURL}/trips/${id}`
export const tripPricePreviewURL = `${BaseURL}/trips/price-preview`

export const optionsURL = `${BaseURL}/options`

export function buildQuery(params: Record<string, unknown>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  return search.toString()
}
