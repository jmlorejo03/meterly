import { useEffect } from 'react'
import { ArrowRight, Droplets, Equal, Moon, Sun, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { electricity, peso, useStored, water } from '../lib/state'
import { Brand } from './Brand'
import { Card } from './ui'

function EstimateRow({ label, usage, unit, bill, icon }: {
  label: string
  usage?: number | null
  unit?: string
  bill: string
  icon: ReactNode
}) {
  return <div className={`landing-estimate-row ${label === 'Combined total' ? 'landing-estimate-row-total' : ''}`}>
    <span className="landing-estimate-icon" aria-hidden="true">{icon}</span>
    <span className="landing-estimate-copy">
      <strong>{label}</strong>
      {usage !== undefined && <span className={usage === null ? '' : 'num'}>{usage === null ? 'No usage entered' : `${usage.toFixed(1)} ${unit}`}</span>}
    </span>
    <strong className={`num landing-estimate-value ${label === 'Combined total' ? 'landing-estimate-combined' : ''}`}>{bill}</strong>
  </div>
}

export default function LandingPage() {
  const [s, set, storageError] = useStored()
  const electric = electricity(s)
  const waterResult = water(s)
  const hasElectricity = electric.usage > 0 || electric.bill > 0
  const hasWater = waterResult.usage > 0 || waterResult.bill > 0
  const hasEstimate = hasElectricity || hasWater
  const total = electric.bill + waterResult.bill
  const periodLabel = s.period === 'dec2026' ? 'Dec 2026' : 'Jan 2027'
  const waterContext = s.provider === 'custom'
    ? `Custom · ₱${s.flat.toFixed(2)}/m³`
    : `${s.provider === 'manila' ? 'Manila Water' : 'Maynilad'} · ${periodLabel}`

  useEffect(() => {
    document.documentElement.classList.toggle('light', s.light)
  }, [s.light])

  return <div className="landing-shell">
    <header className="landing-header">
      <Brand href="/" />
      <div className="landing-header-actions">
        <button
          type="button"
          className="icon-btn theme-toggle"
          aria-label={s.light ? 'Switch to dark theme' : 'Switch to light theme'}
          onClick={() => set({ light: !s.light })}
        >
          {s.light ? <Moon size={17} /> : <Sun size={17} />}
        </button>
        <a className="button button--primary landing-header-cta" href="/app#electricity">Open calculator</a>
      </div>
    </header>

    {storageError && <p className="storage-warning" role="status">{storageError}</p>}

    <main>
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-copy">
          <p className="landing-kicker">Philippines · Electricity &amp; Water</p>
          <h1 id="landing-title">Monthly electricity and water estimates.</h1>
          <p className="landing-lede">Estimate electricity from appliances or meter readings, and water from local tariffs or household habits.</p>
          <div className="landing-rate-strip" aria-label="Current estimate rates">
            <span>Electricity ref. <strong className="num">₱{s.rate.toLocaleString('en-PH', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}/kWh</strong></span>
            <span>Water <strong>{waterContext}</strong></span>
          </div>
          <div className="landing-hero-actions">
            <a className="button button--primary" href="/app#electricity">
              Start estimating <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <p className="landing-privacy">Your entries stay in this browser.</p>
        </div>

        <Card className="landing-estimate" aria-labelledby="estimate-title">
          <div className="landing-estimate-heading">
            <h2 id="estimate-title">Monthly estimate</h2>
          </div>
          <div className="landing-estimate-rows">
            <EstimateRow label="Electricity" usage={hasElectricity ? electric.usage : null} unit="kWh" bill={hasElectricity ? peso(electric.bill) : '—'} icon={<Zap size={17} />} />
            <EstimateRow label="Water" usage={hasWater ? waterResult.usage : null} unit="m³" bill={hasWater ? peso(waterResult.bill) : '—'} icon={<Droplets size={17} />} />
            <EstimateRow label="Combined total" bill={peso(total)} icon={<Equal size={17} />} />
          </div>
          <p className="landing-estimate-status">
            {hasEstimate ? 'Showing saved usage from this device.' : <>No saved estimates. <a href="/app?sample=home#electricity">Load sample home</a></>}
          </p>
          <p className="landing-estimate-note">Planning estimate only; check your latest bill for the amount due.</p>
        </Card>
      </section>

      <section className="landing-coverage" aria-label="Estimate scope and assumptions">
        <div className="landing-coverage-column">
          <h2>What it covers</h2>
          <ul>
            <li>Appliance and meter kWh estimates, including what-if hour sliders.</li>
            <li>Tiered Manila Water and Maynilad estimates, custom rates, or household-habit estimates.</li>
          </ul>
        </div>
        <div className="landing-coverage-column">
          <h2>What to expect</h2>
          <ul>
            <li>Electricity rates are editable for co-op and provincial bills.</li>
            <li>Water estimates flag fitted or approximate charges; lifeline subsidies and senior discounts are not included.</li>
          </ul>
        </div>
      </section>
    </main>

    <footer className="landing-footer">
      <Brand href="/" />
      <p>Saved on this device.</p>
      <details className="landing-about">
        <summary>About these estimates</summary>
        <div>
          <p>These are planning estimates, not bills. Water rates and charges vary by provider and billing period; some figures are approximations. Lifeline subsidies and senior discounts are not included.</p>
          <a href="/app#summary">View the detailed assumptions in the calculator</a>
        </div>
      </details>
    </footer>
  </div>
}
