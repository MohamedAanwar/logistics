import { describe, expect, it } from 'vitest'
import { calculatePrice } from './pricing'
import type { ShipmentType } from '@/types/models'

const baseType: ShipmentType = {
  id: 'shp_test',
  name: 'Test cargo',
  description: '',
  basePrice: 100,
  pricePerKm: 2,
  pricePerKg: 0.5,
  requiresRefrigeration: false,
  active: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('calculatePrice', () => {
  it('adds base, distance and weight, then applies tax', () => {
    const price = calculatePrice(baseType, 100, 200, 'standard')

    expect(price.basePrice).toBe(100)
    expect(price.distanceCost).toBe(200)
    expect(price.weightCost).toBe(100)
    expect(price.subtotal).toBe(400)
    expect(price.tax).toBe(56)
    expect(price.total).toBe(456)
  })

  it('charges no surcharge for a standard, non-refrigerated trip', () => {
    const price = calculatePrice(baseType, 100, 200, 'standard')

    expect(price.priorityCost).toBe(0)
    expect(price.refrigerationCost).toBe(0)
  })

  it('adds 20% of the base total for express priority', () => {
    const price = calculatePrice(baseType, 100, 200, 'express')

    expect(price.priorityCost).toBe(80)
    expect(price.subtotal).toBe(480)
  })

  it('adds 15% of the base total when refrigeration is required', () => {
    const price = calculatePrice({ ...baseType, requiresRefrigeration: true }, 100, 200, 'standard')

    expect(price.refrigerationCost).toBe(60)
    expect(price.subtotal).toBe(460)
  })

  it('stacks the express and refrigeration surcharges', () => {
    const price = calculatePrice({ ...baseType, requiresRefrigeration: true }, 100, 200, 'express')

    expect(price.priorityCost).toBe(80)
    expect(price.refrigerationCost).toBe(60)
    expect(price.subtotal).toBe(540)
  })

  it('rounds every figure to two decimal places', () => {
    const price = calculatePrice({ ...baseType, pricePerKg: 0.333 }, 37, 91, 'express')

    for (const value of [price.weightCost, price.subtotal, price.tax, price.total]) {
      expect(value).toBe(Math.round(value * 100) / 100)
    }
  })
})
