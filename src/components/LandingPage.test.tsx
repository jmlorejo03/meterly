import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import LandingPage, { calculatePreview } from './LandingPage'
import { initial } from '../lib/state'

describe('landing page quick preview', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('updates both utility estimates and the combined monthly total by household size', () => {
    const onePerson = calculatePreview(1, initial)
    const sixPeople = calculatePreview(6, initial)

    expect(onePerson.people).toBe(1)
    expect(sixPeople.people).toBe(6)
    expect(sixPeople.electricityKwh).toBeGreaterThan(onePerson.electricityKwh)
    expect(sixPeople.waterM3).toBeGreaterThan(onePerson.waterM3)
    expect(sixPeople.total).toBeGreaterThan(onePerson.total)
    expect(calculatePreview(9, initial).people).toBe(6)
  })

  it('uses the selected electricity rate and water tariff in the preview', () => {
    const standardRate = calculatePreview(3, initial)
    const adjustedRate = calculatePreview(3, { ...initial, rate: 20 })

    expect(adjustedRate.electricityBill).toBeGreaterThan(standardRate.electricityBill)
    expect(adjustedRate.waterBill).toBe(standardRate.waterBill)
  })

  it('renders the live slider, dual gauges, and full-calculator call to action', () => {
    const markup = renderToStaticMarkup(<LandingPage />)

    expect(markup).toContain('Quick preview')
    expect(markup).toContain('id="preview-household-size"')
    expect(markup).toContain('aria-label="Quick preview household size"')
    expect(markup).toContain('Estimated monthly total')
    expect(markup).toContain('Open full calculator')
    expect(markup).toContain('href="/app#electricity"')
    expect(markup.match(/class="landing-meter landing-meter--/g) ?? []).toHaveLength(2)
  })
})
