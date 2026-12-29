import { describe, expect, it } from 'vitest'
import { UTILITY_SAVING_IDEAS } from '../data/utilityTips'
import { initial, type Appliance, type State } from './state'
import { selectRelevantTips } from './tipsEngine'

const appliance = (overrides: Partial<Appliance> = {}): Appliance => ({
  id: 'cooling-1',
  name: 'Air conditioner',
  category: 'Cooling',
  qty: 1,
  watts: 600,
  hours: 2,
  days: 30,
  target: 2,
  ...overrides,
})

const stateWith = (overrides: Partial<State> = {}): State => ({ ...initial, ...overrides })

describe('context-aware utility tips', () => {
  it('prioritizes active What-if savings over cooling share and bill thresholds', () => {
    const state = stateWith({
      items: [appliance({ hours: 8, target: 4, watts: 1000 })],
    })

    expect(selectRelevantTips({ state }).electricTip.id).toBe('electricity-what-if-savings')
    expect(selectRelevantTips({ state }).electricTip.message.taglish).toContain('May around ₱')
  })

  it('selects cooling-share advice and syncs when the slider no longer predicts savings', () => {
    const active = stateWith({ items: [appliance({ hours: 3, target: 2 })] })
    const inactive = stateWith({ items: [appliance({ hours: 3, target: 3 })] })

    expect(selectRelevantTips({ state: active }).electricTip.id).toBe('electricity-what-if-savings')
    expect(selectRelevantTips({ state: inactive }).electricTip.id).toBe('electricity-high-cooling-share')
    expect(selectRelevantTips({ state: inactive }).electricTip.message.taglish).toContain('25°C')
  })

  it('uses the high electricity bill tip for meter readings above the threshold', () => {
    const state = stateWith({ eMode: 'meter', currK: 200 })

    expect(selectRelevantTips({ state }).electricTip.id).toBe('electricity-high-kwh-bill')
    expect(selectRelevantTips({ state }).electricTip.message.taglish).toContain('₱15.5903/kWh')
  })

  it('uses an appliance-share tip when one non-cooling load dominates', () => {
    const state = stateWith({
      items: [
        appliance({ id: 'rice-cooker', name: 'Rice cooker', category: 'Kitchen', watts: 500, hours: 2, target: 2, days: 15 }),
        appliance({ id: 'router', name: 'Wi-Fi router', category: 'Work & Entertainment', watts: 10, hours: 3, target: 3, days: 30 }),
      ],
    })
    const { electricTip, hasElectricInput } = selectRelevantTips({ state })

    expect(hasElectricInput).toBe(true)
    expect(electricTip.id).toBe('electricity-appliance-share')
    expect(electricTip.message.taglish).toContain('Rice cooker')
  })

  it('marks the extended Maynilad range tip as approximate', () => {
    const state = stateWith({ provider: 'maynilad', currW: 31 })
    const tip = selectRelevantTips({ state }).waterTip

    expect(tip.id).toBe('water-approximate-extended-range')
    expect(tip.approximate).toBe(true)
    expect(tip.message.taglish).toContain('31.0 m³')
  })

  it('prioritizes near-tier advice, then high usage for water estimates', () => {
    const nearTier = stateWith({ currW: 19.5 })
    const highUse = stateWith({ currW: 25 })

    expect(selectRelevantTips({ state: nearTier }).waterTip.id).toBe('water-near-next-tier')
    expect(selectRelevantTips({ state: nearTier }).waterTip.message.taglish).toContain('0.5 m³')
    expect(selectRelevantTips({ state: nearTier }).waterTip.message.taglish).toContain('toilet flap')
    expect(selectRelevantTips({ state: highUse }).waterTip.id).toBe('water-high-monthly-usage')
    expect(selectRelevantTips({ state: highUse }).waterTip.message.en).toContain('full laundry loads')
  })

  it('returns utility-specific fallbacks when there is no entered usage', () => {
    const tips = selectRelevantTips({ state: initial })

    expect(tips.hasElectricInput).toBe(false)
    expect(tips.hasWaterInput).toBe(false)
    expect(tips.electricTip.id).toBe('electricity-general-tip')
    expect(tips.waterTip.id).toBe('water-general-tip')
    expect(tips.waterTip.message.taglish).toContain('dalawang meter readings')
  })

  it('distinguishes active computed estimates from empty starter tips', () => {
    const state = stateWith({ eMode: 'meter', currK: 75, wMode: 'meter', currW: 5 })
    const tips = selectRelevantTips({ state })

    expect(tips.hasElectricInput).toBe(true)
    expect(tips.hasWaterInput).toBe(true)
    expect(tips.electricTip.id).toBe('electricity-computed-estimate')
    expect(tips.electricTip.message.taglish).toContain('75.0 kWh')
    expect(tips.waterTip.id).toBe('water-computed-estimate')
    expect(tips.waterTip.message.taglish).toContain('5.0 m³')
  })

  it('treats a selected household-habits estimate as active water input', () => {
    const tips = selectRelevantTips({ state: stateWith({ wMode: 'habit' }) })

    expect(tips.hasWaterInput).toBe(true)
    expect(tips.waterTip.id).not.toBe('water-general-tip')
  })

  it('keeps entered but inverted meter readings in the computed state', () => {
    const tips = selectRelevantTips({ state: stateWith({ wMode: 'meter', prevW: 5 }) })

    expect(tips.hasWaterInput).toBe(true)
    expect(tips.waterTip.id).toBe('water-computed-estimate')
  })

  it('offers practical electricity and water saving ideas without zero-use advice', () => {
    const electricityIdeas = UTILITY_SAVING_IDEAS.electricity.map(idea => idea.taglish).join(' ')
    const waterIdeas = UTILITY_SAVING_IDEAS.water.map(idea => idea.taglish).join(' ')

    expect(UTILITY_SAVING_IDEAS.electricity).toHaveLength(5)
    expect(electricityIdeas).toContain('25°C')
    expect(electricityIdeas).toContain('sleep timer')
    expect(electricityIdeas).toContain('door seals')
    expect(electricityIdeas).toContain('plantsa')
    expect(electricityIdeas).toContain('charger')
    expect(UTILITY_SAVING_IDEAS.water).toHaveLength(4)
    expect(waterIdeas).toContain('toilet flap')
    expect(waterIdeas).toContain('final-rinse')
    expect(waterIdeas).toContain('nagsisipilyo')
    expect(waterIdeas).toContain('water meter')
    expect(electricityIdeas.toLowerCase()).not.toContain('itigil ang paggamit ng fan')
  })
})
