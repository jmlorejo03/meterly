import { TOILET_FLUSH_OPTIONS, WATER_HABIT_INPUTS } from '../data/habits'
import { water, peso, type Set, type State } from '../lib/state'
import { Card, KpiStrip, NumberField, SegmentedControl, Slider } from './ui'

type HabitKey = 'showers' | 'minutes' | 'laundry' | 'dishes' | 'flushes'
const BENCHMARKS = [10, 20, 30]

export default function Water({ s, set }: { s: State; set: Set }) {
  const result = water(s)
  const updateHabit = (key: HabitKey, value: number) => {
    switch (key) {
      case 'showers': set({ showers: value }); break
      case 'minutes': set({ minutes: value }); break
      case 'laundry': set({ laundry: value }); break
      case 'dishes': set({ dishes: value }); break
      case 'flushes': set({ flushes: value }); break
    }
  }

  return <div className="water-layout">
    <div className="water-workspace">
      <Card className="space-y-4">
        <div className="water-control-grid">
          <div className="water-provider-control">
            <div className="eyebrow mb-2">WATER PROVIDER</div>
            <SegmentedControl value={s.provider} options={[
              ['manila', 'Manila Water · East'],
              ['maynilad', 'Maynilad · West'],
              ['custom', 'Custom'],
            ]} on={provider => set({ provider })} label="Water provider" />
            {s.provider === 'custom'
              ? <div className="mt-3 max-w-xs"><NumberField label="Flat rate (₱/m³)" value={s.flat} step={0.01} on={flat => set({ flat })} /></div>
              : s.provider === 'maynilad'
                ? <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={s.sewered} onChange={event => set({ sewered: event.currentTarget.checked })} />
                  Connected to sewerage (+20%)
                </label>
                : <p className="mt-2 text-xs text-mute">Manila Water residential sewerage is set to 0%.</p>}
          </div>

          <div>
            <div className="eyebrow mb-2">BILLING PERIOD</div>
            {s.provider === 'custom'
              ? <p className="min-h-11 py-2 text-xs text-mute">Not used with a custom flat rate.</p>
              : <SegmentedControl value={s.period} options={[['dec2026', 'Dec 2026'], ['jan2027', 'Jan 2027']]} on={period => set({ period })} label="Billing period" />}
          </div>

          <div>
            <div className="eyebrow mb-2">HOW WILL YOU ESTIMATE USE?</div>
            <SegmentedControl value={s.wMode} options={[['meter', 'Meter readings'], ['habit', 'Household habits']]} on={wMode => set({ wMode })} label="Water usage estimate mode" />
          </div>
        </div>

        <div className="disclaimer-note">
          Lifeline subsidies and senior discounts are not included. Manila Water January 2027 rates are approximated by scaling from the stated 54.24 / 50.70 average basic charge.
        </div>
      </Card>

      {s.wMode === 'meter'
        ? <Card className="space-y-3" aria-label="Water meter readings">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <NumberField label="Previous meter reading (m³)" value={s.prevW} step={0.1} on={prevW => set({ prevW })} />
            <NumberField label="Current meter reading (m³)" value={s.currW} step={0.1} on={currW => set({ currW })} />
          </div>
          {s.currW < s.prevW && <p className="text-sm text-warning" role="status">Current reading is lower than previous; estimated use is shown as zero.</p>}
          <div className="benchmark-row" aria-label="Quick usage benchmarks">
            <span className="text-xs text-mute">Try a benchmark</span>
            <div className="flex flex-wrap gap-2">
              {BENCHMARKS.map(usage => <button
                key={usage}
                type="button"
                className="benchmark-chip"
                aria-pressed={s.currW - s.prevW === usage}
                onClick={() => set({ currW: s.prevW + usage })}
              ><span className="num">{usage} m³</span></button>)}
            </div>
          </div>
        </Card>
        : <Card className="space-y-4">
          <div>
            <h2 className="font-semibold">Household water habits</h2>
            <p className="mt-1 text-xs text-mute">Approximate habit estimates; actual liters vary by fixture, machine, and routine.</p>
          </div>
          <div className="water-habit-settings">
            <div>
              <div className="eyebrow mb-2">BATHING METHOD</div>
              <SegmentedControl
                value={s.bathMethod}
                options={[['shower', 'Shower'], ['tabo', 'Tabo bath']]}
                on={bathMethod => set({ bathMethod })}
                label="Bathing method"
              />
            </div>
            <label className="water-flush-select">
              <span className="eyebrow">TOILET FLUSH TYPE</span>
              <select value={s.flushLitres} onChange={event => set({ flushLitres: Number(event.currentTarget.value) })}>
                {TOILET_FLUSH_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
          </div>
          {WATER_HABIT_INPUTS
            .filter(input => s.bathMethod !== 'tabo' || input.key !== 'minutes')
            .map(input => <Slider
            key={input.key}
            label={input.label}
            value={s[input.key]}
            max={input.max}
            step={1}
            detail={`${input.unit} · ${input.key === 'showers' && s.bathMethod === 'tabo' ? 'about 18 L per tabo bath' : input.key === 'flushes' ? `${s.flushLitres} L per flush` : input.assumption}`}
            onChange={value => updateHabit(input.key, value)}
          />)}
        </Card>}
    </div>

    <aside className="water-sidebar">
      <KpiStrip bill={result.bill} usage={result.usage} unit="m³" save={result.save} />
      {result.parts.approximate && <p className="approximation-warning" role="status">
        Approximate estimate: Maynilad usage above <span className="num">30 m³</span> uses the <span className="num">21–30 m³</span> rate because no higher-tier data is available.
      </p>}
      <Card aria-labelledby="bill-breakdown">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="bill-breakdown" className="font-semibold">Estimated bill breakdown</h2>
          <span className="num text-xs text-mute">{result.usage.toFixed(1)} m³</span>
        </div>
        <dl className="space-y-2 text-sm">
          {([
            ['Basic charge', result.parts.basic],
            ['FCDA', result.parts.fcda],
            ['Environmental charge', result.parts.environmental],
            ['Sewerage', result.parts.sewerage],
            ['1/2″ meter charge', result.parts.meterCharge],
            ['Fitted effective taxes', result.parts.taxes],
          ] as [string, number][]).map(([label, amount]) => <div key={label} className="flex justify-between gap-3">
            <dt className="text-mute">{label}</dt><dd className="num">{peso(amount)}</dd>
          </div>)}
          <div className="flex justify-between gap-3 border-t border-line pt-3 text-base font-semibold">
            <dt>Total</dt><dd className="num">{peso(result.bill)}</dd>
          </div>
        </dl>
        <p className="disclaimer-note mt-4">The 2.45% effective tax is fitted to sample bills; this estimate does not add 12% VAT.</p>
      </Card>
    </aside>
  </div>
}
