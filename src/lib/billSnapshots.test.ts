import { describe, expect, it } from 'vitest'
import { calculateBillDeltas, isBillSnapshot } from './billSnapshots'

describe('bill snapshot comparisons', () => {
  it('calculates currency and percentage changes for each utility and total', () => {
    const deltas = calculateBillDeltas(
      { electricity: 1200, water: 220, total: 1420 },
      { electricity: 1000, water: 200, total: 1200 },
    )

    expect(deltas.electricity).toEqual({ amount: 200, percent: 20 })
    expect(deltas.water).toEqual({ amount: 20, percent: 10 })
    expect(deltas.total).toEqual({ amount: 220, percent: 220 / 1200 * 100 })
  })

  it('marks percentage change unavailable when the previous amount was zero', () => {
    expect(calculateBillDeltas(
      { electricity: 0, water: 5, total: 5 },
      { electricity: 0, water: 0, total: 0 },
    )).toEqual({
      electricity: { amount: 0, percent: null },
      water: { amount: 5, percent: null },
      total: { amount: 5, percent: null },
    })
  })

  it('calculates decreases as negative currency and percentage deltas', () => {
    expect(calculateBillDeltas(
      { electricity: 800, water: 180, total: 980 },
      { electricity: 1000, water: 200, total: 1200 },
    )).toEqual({
      electricity: { amount: -200, percent: -20 },
      water: { amount: -20, percent: -10 },
      total: { amount: -220, percent: -220 / 1200 * 100 },
    })
  })

  it('rejects malformed or invalid stored snapshots', () => {
    expect(isBillSnapshot({
      electricity: 100,
      water: 20,
      total: 120,
      profileId: 'solo-renter',
      savedAt: '2026-12-30T00:00:00.000Z',
    })).toBe(true)
    expect(isBillSnapshot({
      electricity: -1,
      water: 20,
      total: 19,
      profileId: 'unknown',
      savedAt: 'not-a-date',
    })).toBe(false)
  })
})
