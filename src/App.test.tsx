import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import App from './App'

describe('summary mascot tip placement', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { location: { hash: '#summary', search: '' } })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the summary tip after the content and about panel, before the footer', () => {
    const markup = renderToStaticMarkup(<App />)
    const sharing = markup.indexOf('class="summary-sharing"')
    const about = markup.indexOf('About these estimates')
    const tip = markup.indexOf('class="summary-tip-stack"')
    const footer = markup.indexOf('class="site-footer"')

    expect(sharing).toBeGreaterThan(-1)
    expect(sharing).toBeLessThan(about)
    expect(about).toBeLessThan(tip)
    expect(tip).toBeLessThan(footer)
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain('class="print-receipt"')
    expect(markup).toContain('Household profile: No preset')
    expect(markup).toContain('Electricity rate: ₱15.5903 per kWh')
    const plainText = markup.match(/<pre class="plain-text-preview[^"]*">([\s\S]*?)<\/pre>/)?.[1] ?? ''
    expect(plainText).not.toContain('/brand/')
    expect(plainText).not.toContain('Bolt tip')
    expect(plainText).not.toContain('Drop tip')
    expect(plainText).not.toMatch(/\p{Extended_Pictographic}/u)
  })
})
