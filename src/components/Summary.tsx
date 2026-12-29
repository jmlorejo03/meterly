import { useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Copy, Minus, Printer, Share2 } from 'lucide-react'
import { HOUSEHOLD_PROFILE_LABELS } from '../data/householdProfiles'
import { electricity, peso, type State, water } from '../lib/state'
import { BILL_SNAPSHOT_STORAGE_KEY, calculateBillDeltas, isBillSnapshot, type BillAmounts, type BillDelta, type BillSnapshot } from '../lib/billSnapshots'
import type { TipTab } from '../data/utilityTips'
import { Card } from './ui'

const DELTA_ROWS: { key: keyof BillAmounts; label: string }[] = [
  { key: 'electricity', label: 'Electricity' },
  { key: 'water', label: 'Water' },
  { key: 'total', label: 'Combined total' },
]

function deltaLabel(delta: BillDelta): string {
  const amount = delta.amount > 0
    ? `+${peso(delta.amount)}`
    : delta.amount < 0
      ? `−${peso(Math.abs(delta.amount))}`
      : peso(0)
  const percent = delta.percent === null
    ? 'percentage unavailable from a zero baseline'
    : `${delta.percent > 0 ? '+' : ''}${delta.percent.toFixed(1)}%`
  return `${amount} · ${percent}`
}

export default function Summary({ s, onNavigate }: { s: State; onNavigate: (tab: TipTab) => void }) {
  const electric = electricity(s)
  const waterResult = water(s)
  const hasElectricity = electric.usage > 0 || electric.bill > 0
  const hasWater = waterResult.usage > 0 || waterResult.bill > 0
  const total = electric.bill + waterResult.bill
  const tips = [...electric.tips, ...waterResult.tips].sort((a, b) => b.save - a.save).slice(0, 5)
  const [status, setStatus] = useState('')
  const [snapshot, setSnapshot] = useState<BillSnapshot | null>(null)
  const [snapshotNotice, setSnapshotNotice] = useState('')
  const currentAmounts: BillAmounts = { electricity: electric.bill, water: waterResult.bill, total }
  const deltas = snapshot ? calculateBillDeltas(currentAmounts, snapshot) : null
  const waterProvider = s.provider === 'manila' ? 'Manila Water' : s.provider === 'maynilad' ? 'Maynilad' : 'Custom rate'
  const tariffPeriod = s.period === 'jan2027' ? 'January 2027' : 'December 2026'

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BILL_SNAPSHOT_STORAGE_KEY)
      if (saved === null) return
      const parsed: unknown = JSON.parse(saved)
      if (!isBillSnapshot(parsed)) {
        console.warn('Meterly ignored an invalid saved bill snapshot.')
        setSnapshotNotice('The saved comparison could not be read. Save a new previous estimate to replace it.')
        return
      }
      setSnapshot(parsed)
    } catch (error) {
      console.error('Meterly could not restore the previous bill snapshot.', error)
      setSnapshotNotice('The saved comparison could not be read. Save a new previous estimate to replace it.')
    }
  }, [])

  const text = useMemo(() => {
    const lines = ['Meterly monthly estimate']
    if (hasElectricity) lines.push(`Electricity: ${peso(electric.bill)} for ${electric.usage.toFixed(1)} kWh`)
    if (hasWater) lines.push(`Water: ${peso(waterResult.bill)} for ${waterResult.usage.toFixed(1)} m³`)
    lines.push(`Monthly total: ${peso(total)}`)
    if (tips.length) {
      lines.push('Savings ideas')
      tips.forEach(tip => lines.push(`${tip.label}: save ${peso(tip.save)} per month`))
    }
    lines.push('meterly.jmlorejo.studio')
    return lines.join('\n')
  }, [electric.bill, electric.usage, hasElectricity, hasWater, tips, total, waterResult.bill, waterResult.usage])

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Summary copied and ready to paste.')
    } catch (error) {
      console.error('Unable to copy the Meterly summary.', error)
      setStatus('Could not copy. Select the plain-text summary below and copy it manually.')
    }
  }

  const shareSummary = async () => {
    try {
      await navigator.share({ title: 'Meterly monthly estimate', text })
      setStatus('Summary shared.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('Unable to share the Meterly summary.', error)
      setStatus('Could not open the share sheet. You can copy the summary instead.')
    }
  }

  const saveSnapshot = () => {
    const next: BillSnapshot = {
      ...currentAmounts,
      profileId: s.profileId,
      savedAt: new Date().toISOString(),
    }
    try {
      localStorage.setItem(BILL_SNAPSHOT_STORAGE_KEY, JSON.stringify(next))
      setSnapshot(next)
      setSnapshotNotice('Previous estimate saved in this browser.')
    } catch (error) {
      console.error('Meterly could not save the previous bill snapshot.', error)
      setSnapshotNotice('Could not save the previous estimate in this browser.')
    }
  }

  const waterTariffNote = s.provider === 'custom'
    ? `Custom water rate: ${peso(s.flat)} per m³.`
    : `${waterProvider} · ${tariffPeriod}${s.provider === 'maynilad' && s.sewered ? ' · sewerage included' : ''}.`

  return <div className="summary-layout">
    {(hasElectricity || hasWater) && <section className={`summary-comparison ${hasElectricity && hasWater ? 'grid grid-cols-2' : 'grid grid-cols-1'}`}>
      {hasElectricity && <Card className="summary-utility summary-utility--electricity">
        <div className="eyebrow">ELECTRICITY</div>
        <div className="num mt-1 text-xl font-semibold">{peso(electric.bill)}</div>
        <p className="mt-1 text-xs text-mute"><span className="num">{electric.usage.toFixed(1)} kWh</span> / month</p>
      </Card>}
      {hasWater && <Card className="summary-utility summary-utility--water">
        <div className="eyebrow">WATER</div>
        <div className="num mt-1 text-xl font-semibold">{peso(waterResult.bill)}</div>
        <p className="mt-1 text-xs text-mute"><span className="num">{waterResult.usage.toFixed(1)} m³</span> / month</p>
      </Card>}
    </section>}

    <Card className="summary-total">
      <div className="eyebrow">MONTHLY HOUSEHOLD TOTAL</div>
      <div className="num mt-2 text-4xl font-semibold tracking-tight">{peso(total)}</div>
      <p className="mt-3 text-sm text-mute">12-month projection if usage and rates stay the same: <span className="num text-ink">{peso(total * 12)}</span></p>
      {total === 0 && <div className="zero-estimate-cta">
        <p>Choose a starting point to see a useful monthly estimate.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn on" onClick={() => onNavigate('electricity')}>Go to Electricity</button>
          <button type="button" className="btn" onClick={() => onNavigate('water')}>Go to Water</button>
        </div>
      </div>}
    </Card>

    <Card className="summary-snapshot">
      <div className="summary-snapshot-heading">
        <div>
          <h2 className="font-semibold">Last month comparison</h2>
          <p className="mt-1 text-xs text-mute">Save the current estimate as a local previous-period baseline.</p>
        </div>
        <button type="button" className="btn shrink-0" onClick={saveSnapshot}>
          {snapshot ? 'Update snapshot' : 'Save as last month'}
        </button>
      </div>
      {snapshot && deltas
        ? <>
          <p className="summary-snapshot-meta">
            Previous: {HOUSEHOLD_PROFILE_LABELS[snapshot.profileId]} · saved {new Date(snapshot.savedAt).toLocaleDateString('en-PH')}
          </p>
          <div className="summary-delta-list">
            {DELTA_ROWS.map(({ key, label }) => {
              const delta = deltas[key]
              const DeltaIcon = delta.amount > 0 ? ArrowUpRight : delta.amount < 0 ? ArrowDownRight : Minus
              const deltaClass = delta.amount > 0 ? 'text-warning' : delta.amount < 0 ? 'text-accent-green' : 'text-mute'
              return <div className="summary-delta-row" key={key}>
                <div>
                  <strong>{label}</strong>
                  <span className="summary-delta-amount">Previous {peso(snapshot[key])} · Current {peso(currentAmounts[key])}</span>
                </div>
                <span className={`summary-delta-value ${deltaClass}`} aria-label={`${label}: ${deltaLabel(delta)}`}>
                  <DeltaIcon size={16} className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {deltaLabel(delta)}
                </span>
              </div>
            })}
          </div>
        </>
        : <p className="mt-3 text-sm text-mute">No previous estimate saved yet.</p>}
      {snapshotNotice && <p className="mt-2 text-xs text-mute" role="status" aria-live="polite">{snapshotNotice}</p>}
    </Card>

    <Card className="summary-ideas">
      <h2 className="font-semibold">Top savings ideas</h2>
      {tips.length
        ? <ol className="mt-2 divide-y divide-line">
          {tips.map((tip, index) => <li key={`${tip.label}-${index}`} className="flex justify-between gap-3 py-3 text-sm">
            <span><span className="mr-2 text-mute">{index + 1}.</span>{tip.label}</span>
            <span className="shrink-0 text-accent-green"><span className="num">{peso(tip.save)}</span>/mo</span>
          </li>)}
        </ol>
        : <p className="mt-2 text-sm text-mute">Try a lower what-if appliance setting or compare a 10% water reduction.</p>}
    </Card>

    <div className="summary-sharing">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button type="button" className="btn on gap-2" onClick={() => void copySummary()}><Copy size={16} className="h-4 w-4 shrink-0" />Copy summary</button>
        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' &&
          <button type="button" className="btn flex items-center justify-center gap-2" onClick={() => void shareSummary()}>
            <Share2 size={16} className="h-4 w-4 shrink-0" />Share
          </button>}
        <button type="button" className="btn gap-2" onClick={() => window.print()}><Printer size={16} className="h-4 w-4 shrink-0" />Print receipt</button>
      </div>
      <p className="min-h-5 text-sm text-mute" role="status" aria-live="polite">{status}</p>
      <details className="card">
        <summary className="cursor-pointer text-sm font-medium">Preview plain-text message</summary>
        <pre className="plain-text-preview mt-3 whitespace-pre-wrap break-words text-xs leading-relaxed text-mute">{text}</pre>
      </details>
    </div>

    <section className="print-receipt" aria-label="Printable household receipt">
      <p className="receipt-kicker">Meterly · household utility estimate</p>
      <h1>Monthly bill receipt</h1>
      <p className="receipt-profile">Household profile: {HOUSEHOLD_PROFILE_LABELS[s.profileId]}</p>
      <dl className="receipt-amounts">
        <div><dt>Electricity · {electric.usage.toFixed(1)} kWh</dt><dd>{peso(electric.bill)}</dd></div>
        <div><dt>Water · {waterResult.usage.toFixed(1)} m³</dt><dd>{peso(waterResult.bill)}</dd></div>
        <div className="receipt-total"><dt>Combined total</dt><dd>{peso(total)}</dd></div>
      </dl>
      <div className="receipt-notes">
        <p>Electricity rate: ₱{s.rate.toFixed(4)} per kWh. Verify the effective rate on your latest bill.</p>
        <p>Water tariff: {waterTariffNote} Estimate only; charges may differ from your provider’s current bill.</p>
      </div>
      <section className="receipt-comparison">
        <h2>Last month comparison</h2>
        {snapshot && deltas
          ? <dl className="receipt-amounts">
            {DELTA_ROWS.map(({ key, label }) => <div key={key}>
              <dt>{label}: previous {peso(snapshot[key])} · change {deltaLabel(deltas[key])}</dt>
              <dd>{peso(currentAmounts[key])}</dd>
            </div>)}
          </dl>
          : <p>No previous estimate saved.</p>}
      </section>
    </section>
  </div>
}
