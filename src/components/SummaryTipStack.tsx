import { MascotTipBanner } from './MascotTipBanner'
import type { UtilityTip, TipTab } from '../data/utilityTips'

export function SummaryTipStack({ tips, onNavigate }: {
  tips: UtilityTip[]
  onNavigate: (tab: TipTab) => void
}) {
  return <div className="summary-tip-stack" data-tip-count={tips.length}>
    {tips.map(tip => <MascotTipBanner
      key={tip.id}
      tip={tip}
      mascot={tip.utility}
      scope="summary"
      badge={tips.length === 1 ? 'Session tip' : undefined}
      compact={tips.length === 1}
      onNavigate={onNavigate}
    />)}
  </div>
}
