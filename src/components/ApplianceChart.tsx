import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { peso } from '../lib/state'
import { Card } from './ui'

export type ChartItem = { name: string; label: string; qty: number; cost: number; usage: number; share: number }

export default function ApplianceChart({ data, period }: { data: ChartItem[]; period: 'daily' | 'weekly' | 'monthly' }) {
  if (data.length === 0) return null
  const periodLabel = period === 'daily' ? 'daily' : period === 'weekly' ? 'weekly' : 'monthly'
  const usageUnit = period === 'daily' ? 'kWh/day' : period === 'weekly' ? 'kWh/wk' : 'kWh'
  const costUnit = period === 'daily' ? '/day' : period === 'weekly' ? '/wk' : '/month'
  return <Card aria-labelledby="chart-title">
    <h2 id="chart-title" className="mb-1 font-semibold">Biggest {periodLabel} costs</h2>
    <p className="mb-3 text-xs text-mute">Estimated cost by appliance, highest first.</p>
    <div className="sr-only" aria-label="Text alternative">
      {data.map(item => `${item.label}: ${peso(item.cost)} ${costUnit}`).join('. ')}
    </div>
    <ResponsiveContainer width="100%" height={Math.max(170, data.length * 42)}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="label" width={140} tick={{ fill: 'var(--mute)', fontSize: 11 }} />
        <Tooltip
          cursor={{ fill: 'color-mix(in srgb, var(--action-fill) 8%, transparent)' }}
          content={({ active, payload }) => {
            const item = payload?.[0]?.payload as ChartItem | undefined
            if (!active || !item) return null
            return <div className="chart-tooltip">
              <p className="mb-2 font-semibold">{item.label}</p>
              <p><span className="text-mute">Usage</span><span className="num">{item.usage.toFixed(2)} {usageUnit}</span></p>
              <p><span className="text-mute">Cost</span><span className="num">{peso(item.cost)} {costUnit}</span></p>
              <p><span className="text-mute">Share of total</span><span className="num">{item.share.toFixed(1)}%</span></p>
            </div>
          }}
          contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}
        />
        <Bar dataKey="cost" radius={[0, 5, 5, 0]} isAnimationActive animationDuration={280}>
          {data.map((item, index) => <Cell key={`${item.label}-${index}`} fill={index === 0
            ? 'var(--action-fill)'
            : 'color-mix(in srgb, var(--action-fill) 32%, var(--muted))'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </Card>
}
