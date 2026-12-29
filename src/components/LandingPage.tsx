import { useEffect, useState } from 'react'
import { ArrowRight, Droplets, Moon, Sun, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { BATH_METHODS } from '../data/habits'
import { electricityCost, electricityKwh } from '../lib/calculations'
import { habitM3, peso, type State, useStored } from '../lib/state'
import { customWaterBill, waterBill as calculateWaterBill } from '../lib/tariffs'
import { Brand } from './Brand'
import { Card } from './ui'

const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 45
const PREVIEW_ELECTRICITY_MAX = 700
const PREVIEW_WATER_MAX = 30

type PreviewFigures = {
  people: number
  electricityKwh: number
  electricityBill: number
  waterM3: number
  waterBill: number
  total: number
}

export function calculatePreview(householdSize: number, state: State): PreviewFigures {
  const people = Number.isFinite(householdSize)
    ? Math.max(1, Math.min(6, Math.round(householdSize)))
    : 3
  const electricityUsage = electricityKwh({
    quantity: people,
    watts: 1000,
    hoursPerDay: 3.5,
    daysPerMonth: 30,
  })
  const waterState: State = {
    ...state,
    bathMethod: BATH_METHODS[0].value,
    flushLitres: 6,
    showers: people,
    minutes: 6,
    laundry: people * 2,
    dishes: people * 5,
    flushes: people * 4,
  }
  const waterUsage = habitM3(waterState)
  const electricityBill = electricityCost(electricityUsage, state.rate)
  const waterBill = state.provider === 'custom'
    ? customWaterBill(waterUsage, state.flat).total
    : calculateWaterBill(state.provider, state.period, waterUsage, state.sewered).total

  return {
    people,
    electricityKwh: electricityUsage,
    electricityBill,
    waterM3: waterUsage,
    waterBill,
    total: electricityBill + waterBill,
  }
}

function MeterGauge({ label, value, unit, bill, max, icon, kind }: {
  label: string
  value: number
  unit: string
  bill: number
  max: number
  icon: ReactNode
  kind: 'electricity' | 'water'
}) {
  const progress = Math.max(0, Math.min(1, value / max))
  const dashOffset = GAUGE_CIRCUMFERENCE * (1 - progress)

  return <figure
    className={`landing-meter landing-meter--${kind}`}
    aria-label={`${label}: ${value.toFixed(1)} ${unit} per month, ${peso(bill)} estimated monthly`}
  >
    <div className="landing-meter-dial" aria-hidden="true">
      <svg viewBox="0 0 112 112">
        <circle className="landing-meter-track" cx="56" cy="56" r="45" />
        <circle
          className="landing-meter-progress"
          cx="56"
          cy="56"
          r="45"
          style={{ strokeDasharray: GAUGE_CIRCUMFERENCE, strokeDashoffset: dashOffset }}
        />
      </svg>
      <div className="landing-meter-reading">
        <span className="landing-meter-icon">{icon}</span>
        <strong className="num">{value.toFixed(1)}</strong>
        <span>{unit}/mo</span>
      </div>
    </div>
    <figcaption>
      <strong>{label}</strong>
      <span className="num">{peso(bill)}/mo</span>
    </figcaption>
  </figure>
}

export default function LandingPage() {
  const [s, set, storageError] = useStored()
  const [householdSize, setHouseholdSize] = useState(3)
  const preview = calculatePreview(householdSize, s)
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
          <h1 id="landing-title">A clearer read on your monthly bills.</h1>
          <p className="landing-lede">Explore a quick household estimate, then fine-tune it with your appliances, meter readings, or water habits.</p>
          <div className="landing-hero-actions">
            <a className="button button--primary" href="/app#electricity">
              Start with your own numbers <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <p className="landing-privacy">Your entries stay in this browser.</p>
        </div>

        <Card className="landing-preview" aria-labelledby="preview-title">
          <div className="landing-preview-heading">
            <div>
              <p className="landing-preview-kicker">A small, adjustable example</p>
              <h2 id="preview-title">Quick preview</h2>
            </div>
            <span className="landing-preview-mark" aria-hidden="true">01 / 02</span>
          </div>

          <div className="landing-preview-control">
            <div className="landing-preview-control-label">
              <label htmlFor="preview-household-size">Household size</label>
              <output htmlFor="preview-household-size" aria-live="polite">
                {preview.people} {preview.people === 1 ? 'person' : 'people'}
              </output>
            </div>
            <input
              id="preview-household-size"
              type="range"
              min="1"
              max="6"
              step="1"
              value={householdSize}
              onChange={event => setHouseholdSize(Number(event.currentTarget.value))}
              aria-label="Quick preview household size"
              className="landing-preview-slider"
            />
            <div className="landing-preview-range-labels" aria-hidden="true"><span>1 person</span><span>6 people</span></div>
          </div>

          <div className="landing-meter-grid" aria-label="Illustrative monthly usage estimates">
            <MeterGauge
              kind="electricity"
              label="Electricity"
              value={preview.electricityKwh}
              unit="kWh"
              bill={preview.electricityBill}
              max={PREVIEW_ELECTRICITY_MAX}
              icon={<Zap size={15} strokeWidth={2} />}
            />
            <MeterGauge
              kind="water"
              label="Water"
              value={preview.waterM3}
              unit="m³"
              bill={preview.waterBill}
              max={PREVIEW_WATER_MAX}
              icon={<Droplets size={15} strokeWidth={2} />}
            />
          </div>

          <div className="landing-preview-total">
            <span>Estimated monthly total</span>
            <strong className="num" aria-live="polite">{peso(preview.total)}</strong>
          </div>
          <p className="landing-preview-note">
            Illustrative baseline: about 105 kWh and 4.4 m³ per person/month · {waterContext}; electricity at ₱{s.rate.toFixed(4)}/kWh. Preview changes do not edit saved data.
          </p>
          <a className="button button--primary landing-preview-cta" href="/app#electricity">
            Open full calculator <ArrowRight size={16} aria-hidden="true" />
          </a>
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
