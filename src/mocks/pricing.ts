import type { PriceBreakdown, ShipmentType, TripPriority } from '@/types/models'

const EXPRESS_SURCHARGE_RATE = 0.2
const REFRIGERATION_SURCHARGE_RATE = 0.15
const TAX_RATE = 0.14
const CURRENCY = 'USD'

const round = (value: number) => Math.round(value * 100) / 100

export function calculatePrice(
  shipmentType: ShipmentType,
  distanceKm: number,
  weightKg: number,
  priority: TripPriority,
): PriceBreakdown {
  const basePrice = shipmentType.basePrice
  const distanceCost = shipmentType.pricePerKm * distanceKm
  const weightCost = shipmentType.pricePerKg * weightKg
  const baseTotal = basePrice + distanceCost + weightCost

  const priorityCost = priority === 'express' ? baseTotal * EXPRESS_SURCHARGE_RATE : 0
  const refrigerationCost = shipmentType.requiresRefrigeration
    ? baseTotal * REFRIGERATION_SURCHARGE_RATE
    : 0

  const subtotal = baseTotal + priorityCost + refrigerationCost
  const tax = subtotal * TAX_RATE

  return {
    basePrice: round(basePrice),
    distanceCost: round(distanceCost),
    weightCost: round(weightCost),
    priorityCost: round(priorityCost),
    refrigerationCost: round(refrigerationCost),
    subtotal: round(subtotal),
    tax: round(tax),
    total: round(subtotal + tax),
    currency: CURRENCY,
  }
}
