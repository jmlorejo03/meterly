import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { UTILITY_TIPS } from '../data/utilityTips'
import { SummaryTipStack } from './SummaryTipStack'

describe('summary mascot tip layout', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders one compact tip in a full-width stack', () => {
    const markup = renderToStaticMarkup(
      <SummaryTipStack tips={[UTILITY_TIPS.electricity.noInput]} onNavigate={() => undefined} />,
    )

    expect(markup).toContain('class="summary-tip-stack" data-tip-count="1"')
    expect(markup).toContain('class="mascot-tip mascot-tip--electricity mascot-tip--compact"')
    expect(markup.match(/class="mascot-tip(?:\s|")/g) ?? []).toHaveLength(1)
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain('Top Saving Ideas')
    expect(markup).toContain('25°C')
  })

  it('renders two full-width tip rows instead of a side-by-side layout', () => {
    const markup = renderToStaticMarkup(
      <SummaryTipStack
        tips={[UTILITY_TIPS.electricity.computedEstimate, UTILITY_TIPS.water.computedEstimate]}
        onNavigate={() => undefined}
      />,
    )

    expect(markup).toContain('class="summary-tip-stack" data-tip-count="2"')
    expect(markup.match(/class="mascot-tip(?:\s|")/g) ?? []).toHaveLength(2)
    expect(markup).toContain('/brand/watt.png')
    expect(markup).toContain('/brand/drop.png')
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain('final-rinse')
  })
})
