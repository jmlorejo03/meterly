import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { BarChart3, Droplets, Moon, RotateCcw, Sun, Zap } from 'lucide-react'
import { useStored, electricity, initial, peso, water } from './lib/state'
import Electricity from './components/Electricity'
import Water from './components/Water'
import Summary from './components/Summary'
import { createSampleHousehold } from './components/sampleHousehold'
import { Card } from './components/ui'
import { Brand } from './components/Brand'
import { MascotTipBanner, MASCOT_TIP_STORAGE_KEY } from './components/MascotTipBanner'
import { SummaryTipStack } from './components/SummaryTipStack'
import { selectRelevantTips } from './lib/tipsEngine'

type Tab = 'electricity' | 'water' | 'summary'
const TABS: { id: Tab; label: string; icon: typeof Zap }[] = [
  { id: 'electricity', label: 'Electricity', icon: Zap },
  { id: 'water', label: 'Water', icon: Droplets },
  { id: 'summary', label: 'Summary', icon: BarChart3 },
]
const tabFromHash = (): Tab => {
  const id = window.location.hash.slice(1)
  return TABS.find(tab => tab.id === id)?.id ?? 'electricity'
}

function AboutEstimates({ reset }: { reset: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return <Card className="about">
    <details>
      <summary className="cursor-pointer font-medium">About these estimates</summary>
      <div className="mt-3 space-y-3 text-xs leading-relaxed text-mute">
        <p>Meterly provides planning estimates, not a bill guarantee. Your provider’s actual rates, billing days, meter size, taxes, discounts, and adjustments may differ.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Source basis: the Manila Water December 2026 tier schedule and 0.86% FCDA values supplied for this estimate. January 2027 is approximated by scaling each listed basic rate by 54.24 / 50.70.</li>
          <li>Maynilad: December 2026 and January 2027 minimum, lifeline, FCDA, and first tier rates as provided. The 11–30 m³ rates are derived from sample bills; above 30 m³ uses the 21–30 rate and is flagged approximate.</li>
          <li>Water model: environmental charge is 30% for Manila Water and 25% for Maynilad; Maynilad sewerage is 20% when connected. The ₱1.50 half-inch meter charge is confirmed for Manila Water and assumed for Maynilad.</li>
          <li>Water tax is a fitted 2.45% effective rate based on sample bills, not a 12% VAT calculation. Lifeline subsidies and senior discounts are not included.</li>
          <li>Electricity rates and appliance wattages are editable estimates. Aircon and refrigerator wattages represent typical average cycling draw.</li>
          <li>Habit estimates use 9 L/min showers, 100 L per laundry load, 8 L/min dishwashing, 6 L per flush, and 4.33 weeks per month.</li>
        </ul>
        <p>Tariff periods shown: December 2026 and January 2027. Verify current provider tariff tables and your latest bill before relying on an estimate.</p>
      </div>
    </details>
    <div className="about-actions">
      {confirming ? <div className="space-y-2" role="group" aria-label="Confirm data reset">
        <p className="text-sm">Reset all saved estimates and theme preferences on this device?</p>
        <div className="flex gap-2">
          <button type="button" className="btn on" onClick={() => { reset(); setConfirming(false) }}>Yes, reset my data</button>
          <button type="button" className="btn" onClick={() => setConfirming(false)}>Cancel</button>
        </div>
      </div> : <button type="button" className="btn gap-2 text-sm" onClick={() => setConfirming(true)}><RotateCcw size={16} className="shrink-0" />Reset my data</button>}
      <p className="mt-2 text-xs text-mute">Your estimates are saved only in this browser’s local storage.</p>
    </div>
  </Card>
}

function AppContent() {
  const [s, set, storageError] = useStored()
  const [tab, setTab] = useState<Tab>(() => tabFromHash())
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const monthlyTotal = electricity(s).bill + water(s).bill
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

  useEffect(() => {
    document.documentElement.classList.toggle('light', s.light)
  }, [s.light])

  useEffect(() => {
    const syncTab = () => setTab(tabFromHash())
    window.addEventListener('hashchange', syncTab)
    if (window.location.hash !== `#${tab}`) window.history.replaceState(null, '', `#${tab}`)
    return () => window.removeEventListener('hashchange', syncTab)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('sample') !== 'home') return
    params.delete('sample')
    const query = params.toString()
    window.history.replaceState(null, '', `/app${query ? `?${query}` : ''}${window.location.hash}`)
    if (s.items.length === 0) set({ items: createSampleHousehold(), eMode: 'list' })
  }, [s.items.length, set])

  const selectTab = (next: Tab) => {
    setTab(next)
    if (window.location.hash !== `#${next}`) window.location.hash = next
  }

  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    if (event.key === 'ArrowLeft') nextIndex = (index + TABS.length - 1) % TABS.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = TABS.length - 1
    if (nextIndex !== undefined) {
      event.preventDefault()
      const next = TABS[nextIndex]
      selectTab(next.id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  const reset = () => {
    set({ ...initial })
    try {
      localStorage.removeItem('meterly')
      localStorage.removeItem(MASCOT_TIP_STORAGE_KEY)
    } catch (error) {
      console.error('Meterly could not clear saved data.', error)
    }
  }

  return <main className="app-shell" data-active-tab={tab}>
    <header className="site-header">
      <Brand href="/app#electricity" />
      <div className="header-actions min-w-0 shrink-0">
        <div className="monthly-pill min-w-0 max-w-[9.5rem] sm:max-w-none">
          <span className="shrink-0">MONTHLY</span>
          <strong className="num min-w-0 truncate tabular-nums">{peso(monthlyTotal)}</strong>
        </div>
        <button type="button" className="icon-btn theme-toggle shrink-0" aria-label={s.light ? 'Switch to dark theme' : 'Switch to light theme'} onClick={() => set({ light: !s.light })}>
          {s.light ? <Moon size={17} /> : <Sun size={17} />}
        </button>
      </div>
    </header>

    <div className="intro">
      <div className="eyebrow">HOUSEHOLD COST PLANNER · PHILIPPINES</div>
      <h1>Estimate household utility costs.</h1>
      <p>Estimate electricity and water from appliances, meter readings, or household habits. Your entries stay on this device.</p>
    </div>

    <nav className="tab-nav" role="tablist" aria-label="Bill estimate sections">
      {TABS.map((item, index) => <button
        key={item.id}
        ref={element => { tabRefs.current[index] = element }}
        id={`${item.id}-tab`}
        type="button"
        role="tab"
        aria-selected={tab === item.id}
        aria-controls="active-panel"
        tabIndex={tab === item.id ? 0 : -1}
        className={`tab-button ${tab === item.id ? 'selected' : ''}`}
        onClick={() => selectTab(item.id)}
        onKeyDown={event => handleTabKey(event, index)}
      ><item.icon size={16} className="h-4 w-4 shrink-0" aria-hidden="true" />{item.label}</button>)}
    </nav>

    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
    <section id="active-panel" role="tabpanel" aria-labelledby={`${tab}-tab`} tabIndex={0} className="panel">
      {tab === 'electricity' ? <Electricity s={s} set={set} /> : tab === 'water' ? <Water s={s} set={set} /> : <Summary s={s} onNavigate={selectTab} />}
      <AboutEstimates reset={reset} />
      <section className="mascot-tip-section" aria-label={tab === 'summary' ? 'Summary tips' : `${tab === 'electricity' ? 'Electricity' : 'Water'} tip`}>
        {tab === 'summary'
          ? <SummaryTipStack tips={summaryTips} onNavigate={selectTab} />
          : <MascotTipBanner
            tip={tab === 'electricity' ? relevantTips.electricTip : relevantTips.waterTip}
            mascot={tab}
            scope={tab}
            onNavigate={selectTab}
          />}
      </section>
    </section>

    <footer className="site-footer">
      <span>Made for clearer household estimates.</span>
      <span>Rates are approximations. Check your latest bill.</span>
    </footer>
  </main>
}

export default function App() {
  return <AppContent />
}
