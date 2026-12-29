export type Period = 'dec2026' | 'jan2027'
export type Provider = 'manila' | 'maynilad'

type Tier = { upTo: number; rate: number }
type PeriodTable = {
  minimum: number
  lifeline?: number
  tiers: Tier[]
  fcda: number
}

export type WaterBill = {
  basic: number
  fcda: number
  environmental: number
  sewerage: number
  meterCharge: number
  taxes: number
  total: number
  approximate: boolean
}

export const FITTED_EFFECTIVE_TAX_RATE = 0.0245
export const HALF_INCH_METER_CHARGE = 1.5

const manilaTiers: Tier[] = [
  { upTo: 20, rate: 25.64 },
  { upTo: 40, rate: 48.62 },
  { upTo: 60, rate: 64.09 },
  { upTo: 80, rate: 74.83 },
  { upTo: 100, rate: 78.46 },
  { upTo: 150, rate: 81.95 },
  { upTo: 200, rate: 85.49 },
  { upTo: Number.POSITIVE_INFINITY, rate: 88.99 },
]
const manilaJanFactor = 54.24 / 50.70

export const TARIFFS: Record<Provider, {
  environmentalRate: number
  sewerageRate: number
  periods: Record<Period, PeriodTable>
}> = {
  manila: {
    environmentalRate: 0.30,
    sewerageRate: 0,
    periods: {
      dec2026: { minimum: 210.43, tiers: manilaTiers, fcda: 0.0086 },
      // Approximation: scales all December amounts by the stated 54.24 / 50.70 ratio.
      jan2027: {
        minimum: 210.43 * manilaJanFactor,
        tiers: manilaTiers.map(tier => ({ ...tier, rate: tier.rate * manilaJanFactor })),
        fcda: 0.0086,
      },
    },
  },
  maynilad: {
    environmentalRate: 0.25,
    sewerageRate: 0.20,
    periods: {
      dec2026: {
        minimum: 247.24,
        lifeline: 145.07,
        // TODO: replace the repeated 21–30 m³ rate above 30 m³ when an official tier is available.
        tiers: [{ upTo: 20, rate: 30.27 }, { upTo: 30, rate: 57.14 }, { upTo: Infinity, rate: 57.14 }],
        fcda: -0.0002,
      },
      jan2027: {
        minimum: 262.89,
        lifeline: 154.25,
        tiers: [{ upTo: 20, rate: 32.17 }, { upTo: 30, rate: 60.76 }, { upTo: Infinity, rate: 60.76 }],
        fcda: 0.0014,
      },
    },
  },
}

function assertFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative number`)
  }
}

export function waterBill(provider: Provider, period: Period, m3: number, sewered = false): WaterBill {
  assertFiniteNonNegative(m3, 'Usage')
  const tariff = TARIFFS[provider]?.periods[period]
  if (!tariff) throw new RangeError('Unknown provider or billing period')

  if (m3 === 0) {
    return { basic: 0, fcda: 0, environmental: 0, sewerage: 0, meterCharge: 0, taxes: 0, total: 0, approximate: false }
  }

  let basic = m3 <= 10 ? tariff.lifeline ?? tariff.minimum : tariff.minimum
  let from = 10
  for (const tier of tariff.tiers) {
    basic += Math.max(0, Math.min(m3, tier.upTo) - from) * tier.rate
    from = tier.upTo
  }

  const fcda = basic * tariff.fcda
  const water = basic + fcda
  const environmental = water * TARIFFS[provider].environmentalRate
  const sewerage = sewered ? water * TARIFFS[provider].sewerageRate : 0
  const meterCharge = HALF_INCH_METER_CHARGE
  // This effective tax is fitted to sample bills; it is not a 12% VAT calculation.
  const taxes = (water + environmental + sewerage + meterCharge) * FITTED_EFFECTIVE_TAX_RATE
  const total = water + environmental + sewerage + meterCharge + taxes

  return {
    basic,
    fcda,
    environmental,
    sewerage,
    meterCharge,
    taxes,
    total,
    approximate: provider === 'maynilad' && m3 > 30,
  }
}

export function customWaterBill(m3: number, flatRate: number): WaterBill {
  assertFiniteNonNegative(m3, 'Usage')
  assertFiniteNonNegative(flatRate, 'Flat rate')
  const basic = m3 * flatRate
  return {
    basic,
    fcda: 0,
    environmental: 0,
    sewerage: 0,
    meterCharge: 0,
    taxes: 0,
    total: basic,
    approximate: false,
  }
}
