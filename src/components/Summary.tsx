import { useMemo, useState } from 'react'
import { Copy, Share2 } from 'lucide-react'
import { selectRelevantTips } from '../lib/tipsEngine'
import { electricity, peso, type State, water } from '../lib/state'
import { SummaryTipStack } from './SummaryTipStack'
import type { TipTab } from '../data/utilityTips'
import { Card } from './ui'

export default function Summary({ s, onNavigate }: { s: State; onNavigate: (tab: TipTab) => void }) {
  const electric = electricity(s)
  const waterResult = water(s)
  const relevantTips = selectRelevantTips({ state: s })
  const sessionTip = relevantTips.electricTip.priority >= relevantTips.waterTip.priority
    ? relevantTips.electricTip
    : relevantTips.waterTip
  const summaryTips = relevantTips.hasElectricInput && relevantTips.hasWaterInput
    ? [relevantTips.electricTip, relevantTips.waterTip]
    : relevantTips.hasElectricInput
      ? [relevantTips.electricTip]
      : relevantTips.hasWaterInput
        ? [relevantTips.waterTip]
        : [sessionTip]
  const hasElectricity = electric.usage > 0 || electric.bill > 0
  const hasWater = waterResult.usage > 0 || waterResult.bill > 0
  const total = electric.bill + waterResult.bill
  const tips = [...electric.tips, ...waterResult.tips].sort((a, b) => b.save - a.save).slice(0, 5)
  const [status, setStatus] = useState('')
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

  return <div className="summary-layout">
    <SummaryTipStack tips={summaryTips} onNavigate={onNavigate} />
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
      </div>
      <p className="min-h-5 text-sm text-mute" role="status" aria-live="polite">{status}</p>
      <details className="card">
        <summary className="cursor-pointer text-sm font-medium">Preview plain-text message</summary>
        <pre className="plain-text-preview mt-3 whitespace-pre-wrap break-words text-xs leading-relaxed text-mute">{text}</pre>
      </details>
    </div>
  </div>
}
