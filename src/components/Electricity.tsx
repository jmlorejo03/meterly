import { lazy, Suspense, useState } from 'react'
import { BatteryCharging, CircleHelp, CookingPot, Fan, Monitor, Plus, RotateCcw, Trash2, Undo2, WashingMachine, type LucideIcon } from 'lucide-react'
import { APPLIANCE_CATEGORIES, APPLIANCE_PRESETS } from '../data/appliances'
import { electricity, kwh, peso, type Appliance, type Set, type State } from '../lib/state'
import { createSampleHousehold } from './sampleHousehold'
import { HouseholdProfilePicker } from './HouseholdProfilePicker'
import { Button, Card, EmptyState, KpiStrip, NumberField, SegmentedControl, Slider } from './ui'

const ApplianceChart = lazy(() => import('./ApplianceChart'))
const DEFAULT_RATE = 15.5903
const blank = { name: '', category: 'Other', qty: 1, watts: 100, hours: 1, days: 30 }
const CATEGORY_ICON: Record<string, LucideIcon> = {
  Cooling: Fan,
  'Personal & Charging': BatteryCharging,
  Kitchen: CookingPot,
  'Work & Entertainment': Monitor,
  'Laundry & Bath': WashingMachine,
  Work: Monitor,
  Entertainment: Monitor,
  Laundry: WashingMachine,
  Bath: WashingMachine,
  Other: CircleHelp,
}
export default function Electricity({ s, set }: { s: State; set: Set }) {
  const result = electricity(s)
  const [custom, setCustom] = useState(blank)
  const [removed, setRemoved] = useState<Appliance | null>(null)
  const multiplier = s.eView === 'daily' ? 1 / 30 : s.eView === 'weekly' ? 7 / 30 : 1
  const periodSuffix = s.eView === 'daily' ? '/day' : s.eView === 'weekly' ? '/wk' : '/month'
  const usageUnit = s.eView === 'daily' ? 'kWh/day' : s.eView === 'weekly' ? 'kWh/wk' : 'kWh'

  const add = (item: Omit<Appliance, 'id' | 'target'>) =>
    set({ items: [...s.items, { ...item, id: crypto.randomUUID(), target: item.hours }] })
  const edit = (id: string, patch: Partial<Appliance>) =>
    set({ items: s.items.map(item => item.id === id ? { ...item, ...patch } : item) })
  const remove = (item: Appliance) => {
    set({ items: s.items.filter(candidate => candidate.id !== item.id) })
    setRemoved(item)
  }
  const undo = () => {
    if (removed && !s.items.some(item => item.id === removed.id)) set({ items: [...s.items, removed] })
    setRemoved(null)
  }
  const loadSample = () => set({ items: createSampleHousehold() })
  const chartData = s.items
    .map(item => ({
      name: item.name,
      qty: item.qty,
      usage: kwh(item) * multiplier,
      cost: kwh(item) * s.rate * multiplier,
    }))
    .sort((a, b) => b.cost - a.cost)
    .slice(0, 8)
    .map((item, index, list) => {
      const base = `${item.name}${item.qty > 1 ? ` (×${item.qty})` : ''}`
      const duplicateIndex = list.slice(0, index).filter(previous =>
        `${previous.name}${previous.qty > 1 ? ` (×${previous.qty})` : ''}` === base,
      ).length
      return {
        ...item,
        label: duplicateIndex ? `${base} #${duplicateIndex + 1}` : base,
        share: result.usage > 0 ? item.usage / (result.usage * multiplier) * 100 : 0,
      }
    })

  return <div className="electricity-layout">
    <div className="electricity-workspace">
      <HouseholdProfilePicker profileId={s.profileId} set={set} />
      <Card className="space-y-3">
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <NumberField label="Electricity rate (₱/kWh)" value={s.rate} step={0.0001} on={rate => set({ rate })} />
          </div>
          <button type="button" className="btn shrink-0" onClick={() => set({ rate: DEFAULT_RATE })}>
            <RotateCcw size={16} className="mr-2 h-4 w-4 shrink-0" />Reset rate
          </button>
        </div>
        <p className="text-xs text-mute">Reference rate only. Co-op and provincial users: copy the per-kWh rate on your latest bill.</p>
        <SegmentedControl value={s.eMode} options={[['list', 'Appliance breakdown'], ['meter', 'Quick meter check']]} on={eMode => set({ eMode })} label="Electricity estimate mode" />
      </Card>

      {s.eMode === 'meter' ? <Card className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Electricity meter readings">
        <NumberField label="Previous meter reading (kWh)" value={s.prevK} step={0.1} on={prevK => set({ prevK })} />
        <NumberField label="Current meter reading (kWh)" value={s.currK} step={0.1} on={currK => set({ currK })} />
        {s.currK < s.prevK && <p className="sm:col-span-2 text-sm text-warning" role="status">Current reading is lower than previous; estimated use is shown as zero.</p>}
      </Card> : <>
        <Card className="space-y-3">
          <label className="block text-sm text-mute" htmlFor="appliance-preset">Choose a typical appliance estimate</label>
          <select id="appliance-preset" value="" onChange={event => {
            const preset = APPLIANCE_PRESETS[Number(event.currentTarget.value)]
            if (!preset) return
            add({ ...preset, qty: 1, days: 30 })
            event.currentTarget.value = ''
          }}>
            <option value="" disabled>Add a typical appliance…</option>
            {APPLIANCE_CATEGORIES.filter(category => category !== 'Other').map(category => <optgroup key={category} label={category}>
              {APPLIANCE_PRESETS.map((preset, index) => preset.category === category
                ? <option key={preset.name} value={index}>{preset.name} · {preset.watts} W</option>
                : null)}
            </optgroup>)}
          </select>
          <p className="text-xs text-mute">Typical wattages are editable. Cycling appliances use average draw, not peak draw.</p>
        </Card>

        <details className="card">
          <summary className="flex min-h-8 cursor-pointer items-center gap-2 font-medium"><Plus size={16} className="h-4 w-4 shrink-0" />Add a custom appliance</summary>
          <form className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={event => {
            event.preventDefault()
            if (!custom.name.trim()) return
            add({ ...custom, name: custom.name.trim() })
            setCustom(blank)
          }}>
            <label className="text-sm text-mute sm:col-span-2">Appliance name
              <input required maxLength={60} value={custom.name} onChange={event => setCustom({ ...custom, name: event.currentTarget.value })} />
            </label>
            <label className="text-sm text-mute">Category
              <select value={custom.category} onChange={event => setCustom({ ...custom, category: event.currentTarget.value })}>
                {APPLIANCE_CATEGORIES.map(category => <option key={category}>{category}</option>)}
              </select>
            </label>
            <NumberField label="Quantity" value={custom.qty} step={1} on={qty => setCustom({ ...custom, qty })} />
            <NumberField label="Wattage (W)" value={custom.watts} step={1} on={watts => setCustom({ ...custom, watts })} />
            <NumberField label="Hours used per day" value={custom.hours} max={24} step={0.25} on={hours => setCustom({ ...custom, hours })} />
            <NumberField label="Days used per month" value={custom.days} max={31} step={1} on={days => setCustom({ ...custom, days })} />
            <button className="btn on gap-2 sm:col-span-2" type="submit" disabled={!custom.name.trim()}><Plus size={16} className="h-4 w-4 shrink-0" />Add appliance</button>
          </form>
        </details>

        {s.items.length === 0
          ? <EmptyState
            title="Start with one appliance"
            description="Load a typical home to see an estimate, savings sliders, and a ranked cost chart right away."
            action={<Button type="button" variant="primary" onClick={loadSample}>Load sample household</Button>}
          />
          : <div className="space-y-3">
            {s.items.map(item => {
              const savings = Math.max(0, kwh(item) - kwh(item, item.target)) * s.rate * multiplier
              const CategoryIcon = CATEGORY_ICON[item.category] ?? CircleHelp
              return <article key={item.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2">
                    <CategoryIcon size={16} className="mt-1 h-4 w-4 shrink-0 text-mute" aria-hidden="true" />
                    <div className="min-w-0">
                    <h2 className="break-words font-semibold">{item.name}</h2>
                    <p className="text-xs text-mute">
                      {item.category} · <span className="num">{item.watts} W</span> typical · <span className="num">{(kwh(item) * multiplier).toFixed(1)} {usageUnit}</span> · <span className="num whitespace-nowrap">{peso(kwh(item) * s.rate * multiplier)}</span>{periodSuffix}
                    </p>
                    </div>
                  </div>
                  <button type="button" className="icon-btn" aria-label={`Remove ${item.name}`} onClick={() => remove(item)}>
                    <Trash2 size={16} className="h-4 w-4 shrink-0" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <NumberField label="Quantity" value={item.qty} on={qty => edit(item.id, { qty })} />
                  <NumberField label="Watts" value={item.watts} on={watts => edit(item.id, { watts })} />
                  <NumberField label="Hours/day now" value={item.hours} max={24} step={0.25} on={hours => edit(item.id, { hours, target: Math.min(item.target, hours) })} />
                  <NumberField label="Days/month" value={item.days} max={31} on={days => edit(item.id, { days })} />
                </div>
                <Slider
                  label="What if you used it"
                  value={item.target}
                  max={24}
                  step={0.25}
                  detail="hours/day"
                  onChange={target => edit(item.id, { target })}
                />
                {savings > 0
                  ? <p className="text-sm text-accent-green">Save <span className="num whitespace-nowrap">{peso(savings)}</span>{periodSuffix}</p>
                  : <p className="text-xs text-mute">Set a lower what-if time to estimate savings.</p>}
              </article>
            })}
          </div>}

        {removed && <div className="undo-toast" role="status">
          <span>{removed.name} removed</span>
          <button type="button" className="flex items-center gap-1 font-semibold" onClick={undo}><Undo2 size={16} className="h-4 w-4 shrink-0" />Undo</button>
          <button type="button" className="sr-only" onClick={() => setRemoved(null)} aria-label="Dismiss removal message">Dismiss</button>
        </div>}
      </>}
    </div>

    <aside className="electricity-sidebar">
      <SegmentedControl value={s.eView} options={[
        ['daily', 'Daily'],
        ['weekly', 'Weekly'],
        ['monthly', 'Monthly'],
      ]} on={eView => set({ eView })} label="Consumption view period" />
      <KpiStrip bill={result.bill * multiplier} usage={result.usage * multiplier} unit="kWh" save={result.save * multiplier} period={s.eView} />
      {s.eMode === 'list' && chartData.length > 0
        ? <Suspense fallback={<Card className="text-sm text-mute" role="status">Loading cost chart…</Card>}>
          <ApplianceChart data={chartData} period={s.eView} />
        </Suspense>
        : <Card className="text-sm text-mute">
          <h2 className="font-semibold text-ink">Ranked usage breakdown</h2>
          <p className="mt-1">{s.eMode === 'meter' ? 'Switch to appliance breakdown to compare individual costs.' : `Add appliances to see which ones contribute most to your ${s.eView} estimate.`}</p>
        </Card>}
      <Card className="quick-actions">
        <h2 className="font-semibold">Quick actions</h2>
        <div className="mt-3 grid grid-cols-1 gap-2">
          <button type="button" className="btn" onClick={() => set({ eMode: 'meter' })}>Check a meter reading</button>
          <button type="button" className="btn" onClick={() => set({ eMode: 'list' })}>View appliance breakdown</button>
        </div>
      </Card>
    </aside>
  </div>
}
