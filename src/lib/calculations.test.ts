import { describe, expect, it } from 'vitest'
import { electricityCost, electricityKwh, meterKwh } from './calculations'
import { customWaterBill, waterBill, type Period, type Provider } from './tariffs'
import { habitM3, initial, restoreState } from './state'

const closeTo = (actual: number, expected: number) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(0.5)

describe('electricity calculations', () => {
  it('calculates usage, cost, and the savings from reducing daily hours', () => {
    const appliance = { quantity: 1, watts: 600, hoursPerDay: 8, daysPerMonth: 30 }
    closeTo(electricityCost(electricityKwh(appliance), 15.5903), 2245)
    closeTo(
      electricityCost(electricityKwh(appliance), 15.5903) -
        electricityCost(electricityKwh({ ...appliance, hoursPerDay: 6 }), 15.5903),
      561.25,
    )
    closeTo(electricityCost(200, 15.5903), 3118.06)
  })

  it('uses non-negative meter differences', () => {
    expect(meterKwh(100, 300)).toBe(200)
    expect(meterKwh(300, 100)).toBe(0)
  })

  it('rejects non-finite, negative, and out-of-range inputs', () => {
    expect(() => electricityKwh({ quantity: 1, watts: -1, hoursPerDay: 1, daysPerMonth: 1 })).toThrow(RangeError)
    expect(() => electricityKwh({ quantity: 1, watts: 1, hoursPerDay: 25, daysPerMonth: 1 })).toThrow(RangeError)
    expect(() => electricityCost(Number.NaN, 15)).toThrow(RangeError)
  })
})

describe('water tariff calculations', () => {
  it.each([
    ['manila', 'dec2026', 20, 628.58],
    ['manila', 'jan2027', 20, 672.06],
    ['maynilad', 'dec2026', 20, 705.60],
    ['maynilad', 'jan2027', 20, 751.14],
    ['manila', 'jan2027', 10, 303.79],
    ['maynilad', 'jan2027', 10, 199.70],
  ] as [Provider, Period, number, number][])('matches the %s %s %s m³ sample', (provider, period, usage, expected) => {
    closeTo(waterBill(provider, period, usage).total, expected)
  })

  describe('household water habit estimates', () => {
    it('distinguishes an approximate shower from a tabo bath', () => {
      const shower = {
        ...initial,
        wMode: 'habit' as const,
        bathMethod: 'shower' as const,
        showers: 1,
        minutes: 5,
        laundry: 0,
        dishes: 0,
        flushes: 0,
      }

      expect(habitM3(shower)).toBeCloseTo(1.35)
      expect(habitM3({ ...shower, bathMethod: 'tabo' })).toBeCloseTo(0.54)
    })

    it.each([
      [3.5, 0.105],
      [6, 0.18],
      [9, 0.27],
    ])('uses %s liters per flush for a daily household flush', (flushLitres, expectedM3) => {
      const state = {
        ...initial,
        showers: 0,
        minutes: 0,
        laundry: 0,
        dishes: 0,
        flushes: 1,
        flushLitres,
      }

      expect(habitM3(state)).toBeCloseTo(expectedM3)
    })

    it('restores supported bathing and flush assumptions and ignores invalid flush values', () => {
      expect(restoreState({ bathMethod: 'tabo', flushLitres: 3.5 })).toMatchObject({
        bathMethod: 'tabo',
        flushLitres: 3.5,
      })
      expect(restoreState({ bathMethod: 'unknown', flushLitres: 4 })).toMatchObject({
        bathMethod: initial.bathMethod,
        flushLitres: initial.flushLitres,
      })
    })

    it('uses the approximate dish and laundry liter assumptions in the monthly estimate', () => {
      const state = {
        ...initial,
        showers: 0,
        minutes: 0,
        laundry: 1,
        dishes: 2,
        flushes: 0,
      }

      expect(habitM3(state)).toBeCloseTo((2 * 8 * 30 + 100 * 4.33) / 1000)
    })
  })

  describe('saved state recovery', () => {
    it('uses defaults for malformed saved values and filters corrupt appliances', () => {
      const saved = restoreState({
        light: 'true',
        rate: Number.POSITIVE_INFINITY,
        provider: 'unknown',
        prevK: -20,
        items: [
          { id: 'valid', name: 'Fan', category: 'Cooling', qty: 1, watts: 60, hours: 12, days: 30, target: 8 },
          { id: 'bad', name: 'Broken', category: 'Other', qty: 1, watts: 60, hours: 25, days: 30, target: 8 },
        ],
      })
      expect(saved.light).toBe(initial.light)
      expect(saved.rate).toBe(initial.rate)
      expect(saved.provider).toBe(initial.provider)
      expect(saved.prevK).toBe(initial.prevK)
      expect(saved.items.map(item => item.id)).toEqual(['valid'])
    })

    it('restores a valid electricity display period and defaults invalid values to monthly', () => {
      expect(restoreState({ eView: 'weekly' }).eView).toBe('weekly')
      expect(restoreState({ eView: 'yearly' }).eView).toBe('monthly')
    })
  })

  it('has zero charges at zero usage, including custom rates', () => {
    expect(waterBill('manila', 'dec2026', 0).total).toBe(0)
    expect(customWaterBill(0, 40).total).toBe(0)
  })

  it.each([
    ['manila', 10], ['manila', 11], ['manila', 20], ['manila', 21], ['manila', 30], ['manila', 31],
    ['maynilad', 10], ['maynilad', 11], ['maynilad', 20], ['maynilad', 21], ['maynilad', 30], ['maynilad', 31],
  ] as [Provider, number][])('handles %s tier boundary %s m³', (provider, usage) => {
    const dec = waterBill(provider, 'dec2026', usage)
    expect(Number.isFinite(dec.total)).toBe(true)
    expect(dec.approximate).toBe(provider === 'maynilad' && usage > 30)
  })

  it.each([
    ['manila', 10, 210.43], ['manila', 11, 236.07], ['manila', 20, 466.83],
    ['manila', 21, 515.45], ['manila', 30, 953.03], ['manila', 31, 1001.65],
    ['maynilad', 10, 145.07], ['maynilad', 11, 277.51], ['maynilad', 20, 549.94],
    ['maynilad', 21, 607.08], ['maynilad', 30, 1121.34], ['maynilad', 31, 1178.48],
  ] as [Provider, number, number][])('calculates the %s basic-charge boundary at %s m³', (provider, usage, expectedBasic) => {
    closeTo(waterBill(provider, 'dec2026', usage).basic, expectedBasic)
  })

  it('applies the sewer charge only when selected and flags unsupported usage', () => {
    const withoutSewer = waterBill('maynilad', 'jan2027', 31)
    const withSewer = waterBill('maynilad', 'jan2027', 31, true)
    expect(withSewer.sewerage).toBeGreaterThan(withoutSewer.sewerage)
    expect(withSewer.approximate).toBe(true)
  })

  it('rejects invalid usage and flat rates', () => {
    expect(() => waterBill('manila', 'dec2026', -1)).toThrow(RangeError)
    expect(() => waterBill('manila', 'dec2026', Number.POSITIVE_INFINITY)).toThrow(RangeError)
    expect(() => customWaterBill(1, -5)).toThrow(RangeError)
  })
})
