import { useState } from 'react'
import { ArrowRight, Droplets, Zap } from 'lucide-react'
import { UTILITY_SAVING_IDEAS, type TipLanguage, type TipTab, type UtilityTip } from '../data/utilityTips'

export const MASCOT_TIP_STORAGE_KEY = 'meterly-mascot-tips-v1'

type Props = {
  tip: UtilityTip
  mascot: 'electricity' | 'water'
  scope: 'electricity' | 'water' | 'summary'
  onNavigate: (tab: TipTab) => void
  badge?: string
  language?: TipLanguage
  compact?: boolean
  dismissible?: boolean
}

function readDismissedTips(): string[] {
  try {
    const saved = localStorage.getItem(MASCOT_TIP_STORAGE_KEY)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.every(key => typeof key === 'string')) return parsed
    console.warn('Meterly ignored invalid saved mascot tip preferences.')
  } catch (error) {
    console.warn('Meterly could not restore mascot tip preferences.', error)
  }
  return []
}

export function MascotTipBanner({
  tip,
  mascot,
  scope,
  onNavigate,
  badge,
  language = 'taglish',
  compact = false,
  dismissible = true,
}: Props) {
  const [dismissedTips, setDismissedTips] = useState(readDismissedTips)
  const [storageError, setStorageError] = useState(false)
  const [failedMascot, setFailedMascot] = useState<Props['mascot'] | null>(null)
  const dismissId = `${scope}:${tip.id}`
  const dismissed = dismissible && dismissedTips.includes(dismissId)
  const bannerId = `mascot-tip-${scope}-${mascot}`
  const badgeText = badge ?? (mascot === 'electricity' ? 'Bolt' : 'Drop')
  const toggleDismissal = () => {
    const next = dismissed
      ? dismissedTips.filter(key => key !== dismissId)
      : [...dismissedTips, dismissId]
    setDismissedTips(next)
    try {
      localStorage.setItem(MASCOT_TIP_STORAGE_KEY, JSON.stringify(next))
      setStorageError(false)
    } catch (error) {
      console.error('Meterly could not save mascot tip preferences.', error)
      setStorageError(true)
    }
  }

  if (dismissed) return <section className="mascot-tip mascot-tip--collapsed" aria-live="polite">
    <button
      type="button"
      className="mascot-tip-show"
      aria-expanded={false}
      onClick={toggleDismissal}
    >Show {badgeText.toLowerCase()}</button>
    {storageError && <p className="mascot-tip-error" role="status">This preference could not be saved in this browser.</p>}
  </section>

  return <section
    id={bannerId}
    className={`mascot-tip mascot-tip--${mascot} ${compact ? 'mascot-tip--compact' : ''}`}
    aria-live="polite"
    aria-atomic="true"
  >
    <div className="mascot-tip-art" aria-hidden={failedMascot === mascot}>
      {failedMascot === mascot
        ? mascot === 'electricity'
          ? <Zap size={compact ? 24 : 30} strokeWidth={1.8} />
          : <Droplets size={compact ? 24 : 30} strokeWidth={1.8} />
        : mascot === 'electricity'
          ? <img src="/brand/watt.png" alt="Bolt, Meterly’s electricity mascot" onError={() => setFailedMascot('electricity')} />
          : <img src="/brand/drop.png" alt="Drop, Meterly’s water mascot" onError={() => setFailedMascot('water')} />}
    </div>
    <div className="mascot-tip-copy">
      <div className="mascot-tip-badges">
        <span className="mascot-tip-badge">{badgeText}</span>
        {tip.approximate && <span className="mascot-tip-badge mascot-tip-badge--approximate">Approximate</span>}
      </div>
      <h2>{tip.title[language]}</h2>
      <p>{tip.message[language]}</p>
      <div className="mascot-tip-ideas">
        <h3>Top Saving Ideas</h3>
        <ul>
          {UTILITY_SAVING_IDEAS[mascot].map(idea => <li key={idea.en}>{idea[language]}</li>)}
        </ul>
      </div>
      <div className="mascot-tip-actions">
        <button type="button" className="mascot-tip-cta" onClick={() => onNavigate(tip.targetTab)}>
          {tip.ctaLabel[language]}<ArrowRight size={16} className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
        {dismissible && <button
          type="button"
          className="mascot-tip-dismiss"
          aria-controls={bannerId}
          aria-expanded={true}
          onClick={toggleDismissal}
        >Dismiss</button>}
      </div>
      {storageError && <p className="mascot-tip-error" role="status">This preference could not be saved in this browser.</p>}
    </div>
  </section>
}
