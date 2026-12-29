import { describe, expect, it } from 'vitest'
import { HOUSEHOLD_PROFILES, createHouseholdProfileUpdate, EMPTY_HOUSEHOLD_UPDATE } from './householdProfiles'
import { electricity, habitM3, initial, restoreState } from '../lib/state'
import { selectRelevantTips } from '../lib/tipsEngine'

describe('household starter profiles', () => {
  it('loads appliance and water habit estimates for every profile', () => {
    const expectedRanges = {
      'solo-renter': { electricity: [50, 150], water: [3, 6] },
      'couple-wfh': { electricity: [150, 300], water: [6, 10] },
      'family-of-four': { electricity: [200, 400], water: [12, 18] },
    } as const

    for (const profile of HOUSEHOLD_PROFILES) {
      const state = restoreState({ ...initial, ...createHouseholdProfileUpdate(profile.id) })
      const electricUsage = electricity(state).usage
      const waterUsage = habitM3(state)
      const ranges = expectedRanges[profile.id]

      expect(state.profileId).toBe(profile.id)
      expect(state.eMode).toBe('list')
      expect(state.wMode).toBe('habit')
      expect(state.items.length).toBeGreaterThan(0)
      const tips = selectRelevantTips({ state })
      expect(tips.hasElectricInput).toBe(true)
      expect(tips.hasWaterInput).toBe(true)
      expect(tips.electricTip.id).not.toBe('electricity-general-tip')
      expect(tips.waterTip.id).not.toBe('water-general-tip')
      expect(electricUsage).toBeGreaterThan(ranges.electricity[0])
      expect(electricUsage).toBeLessThan(ranges.electricity[1])
      expect(waterUsage).toBeGreaterThan(ranges.water[0])
      expect(waterUsage).toBeLessThan(ranges.water[1])
    }
  })

  it('returns all estimate inputs to the zero/empty state', () => {
    const state = restoreState({ ...initial, ...EMPTY_HOUSEHOLD_UPDATE })

    expect(state.items).toHaveLength(0)
    expect(electricity(state).usage).toBe(0)
    expect(habitM3(state)).toBe(0)
    expect(state.profileId).toBe('none')
  })
})
