import useFetch from './useFetch'
import { optionsURL } from './URL'
import type { Option } from '@/types/common'
import type { VehicleType } from '@/types/models'

export interface VehicleOption extends Option {
  type: VehicleType
  capacityKg: number
}

export interface ShipmentTypeOption extends Option {
  requiresRefrigeration: boolean
}

export interface LookupOptions {
  clients: Option[]
  drivers: Option[]
  vehicles: VehicleOption[]
  shipmentTypes: ShipmentTypeOption[]
  cities: string[]
}

const EMPTY: LookupOptions = {
  clients: [],
  drivers: [],
  vehicles: [],
  shipmentTypes: [],
  cities: [],
}

export default function useOptions() {
  const { data, loading, error } = useFetch<{ data: LookupOptions }>(optionsURL)

  return { options: data?.data ?? EMPTY, loading, error }
}
