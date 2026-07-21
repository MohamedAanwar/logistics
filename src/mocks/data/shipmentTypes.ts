import type { ShipmentType } from '@/types/models'

const CATALOGUE: Omit<ShipmentType, 'id' | 'createdAt'>[] = [
  {
    name: 'General Cargo',
    description: 'Standard palletised freight with no special handling requirements.',
    basePrice: 120,
    pricePerKm: 1.4,
    pricePerKg: 0.08,
    requiresRefrigeration: false,
    active: true,
  },
  {
    name: 'Refrigerated',
    description: 'Temperature-controlled transport for perishable goods (2°C – 8°C).',
    basePrice: 260,
    pricePerKm: 2.1,
    pricePerKg: 0.18,
    requiresRefrigeration: true,
    active: true,
  },
  {
    name: 'Fragile Goods',
    description: 'Extra padding, reduced stacking and careful handling throughout.',
    basePrice: 210,
    pricePerKm: 1.8,
    pricePerKg: 0.15,
    requiresRefrigeration: false,
    active: true,
  },
  {
    name: 'Hazardous Materials',
    description: 'ADR-certified transport with licensed drivers and documentation.',
    basePrice: 480,
    pricePerKm: 3.2,
    pricePerKg: 0.32,
    requiresRefrigeration: false,
    active: true,
  },
  {
    name: 'Bulk Liquid',
    description: 'Tanker transport for non-hazardous liquids and food-grade products.',
    basePrice: 340,
    pricePerKm: 2.6,
    pricePerKg: 0.09,
    requiresRefrigeration: false,
    active: true,
  },
  {
    name: 'Heavy Machinery',
    description: 'Low-loader transport for oversized and over-weight equipment.',
    basePrice: 620,
    pricePerKm: 4.1,
    pricePerKg: 0.05,
    requiresRefrigeration: false,
    active: true,
  },
  {
    name: 'Pharmaceuticals',
    description: 'Validated cold chain with continuous temperature logging.',
    basePrice: 520,
    pricePerKm: 2.9,
    pricePerKg: 0.4,
    requiresRefrigeration: true,
    active: true,
  },
  {
    name: 'Documents & Parcels',
    description: 'Light express courier service for documents and small parcels.',
    basePrice: 45,
    pricePerKm: 0.9,
    pricePerKg: 0.02,
    requiresRefrigeration: false,
    active: false,
  },
]

export function seedShipmentTypes(): ShipmentType[] {
  return CATALOGUE.map((entry, index) => ({
    ...entry,
    id: `shp_${String(index + 1).padStart(4, '0')}`,
    createdAt: new Date(2024, index, 4).toISOString(),
  }))
}
