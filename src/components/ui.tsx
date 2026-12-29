import { peso } from '../lib/state'
import { SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return <section className={`card ${className}`} {...props} />
}

type ButtonVariant = 'primary' | 'secondary' | 'quiet'

export function Button({
  variant = 'secondary', className = '', ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant }) {
  return <button className={`button button--${variant} ${className}`} {...props} />
}

export function Field({ label, hint, className = '', children }: {
  label: string
  hint?: string
  className?: string
  children: ReactNode
}) {
  return <label className={`field ${className}`}>
    <span className="field-label">{label}</span>
    {children}
    {hint && <span className="field-hint">{hint}</span>}
  </label>
}

export function NumberField({
  label, value, on, min = 0, max, step = 1,
}: {
  label: string
  value: number
  on: (value: number) => void
  min?: number
  max?: number
  step?: number
}) {
  const [draft, setDraft] = useState(String(value))
  const editing = useRef(false)
  useEffect(() => {
    if (!editing.current) setDraft(String(value))
  }, [value])

  return <Field label={label}>
    <input
      className="num text-ink"
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      value={draft}
      onFocus={() => { editing.current = true }}
      onChange={event => {
        const raw = event.currentTarget.value
        setDraft(raw)
        const next = Number(raw)
        if (raw !== '' && Number.isFinite(next)) on(Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, next)))
      }}
      onBlur={() => {
        editing.current = false
        const parsed = Number(draft)
        const normalized = Number.isFinite(parsed) ? Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, parsed)) : min
        setDraft(String(normalized))
        on(normalized)
      }}
    />
  </Field>
}

export function SegmentedControl<T extends string>({
  value, options, on, label,
}: {
  value: T
  options: [T, string][]
  on: (value: T) => void
  label?: string
}) {
  return <div className="segmented-control flex flex-wrap gap-2" role="group" aria-label={label}>
    {options.map(([option, text]) => <button
      key={option}
      type="button"
      aria-pressed={option === value}
      className={`btn ${option === value ? 'on' : ''}`}
      onClick={() => on(option)}
    >{text}</button>)}
  </div>
}

export function Stat({ label, value, detail, className = '' }: {
  label: string
  value: ReactNode
  detail?: ReactNode
  className?: string
}) {
  return <div className={`stat ${className}`}>
    <div className="stat-label">{label}</div>
    <div className="stat-value num text-2xl xl:text-[1.75rem] leading-tight tabular-nums whitespace-nowrap">{value}{detail && <span className="stat-detail">{detail}</span>}</div>
  </div>
}

export function EmptyState({ title, description, action }: {
  title: string
  description: string
  action?: ReactNode
}) {
  return <section className="empty-state">
    <h2>{title}</h2>
    <p>{description}</p>
    {action}
  </section>
}

export function Slider({
  label, value, min = 0, max, step = 1, onChange, detail,
}: {
  label: string
  value: number
  min?: number
  max: number
  step?: number
  onChange: (value: number) => void
  detail?: string
}) {
  return <label className="block text-sm text-mute">
    <span className="flex justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2"><SlidersHorizontal size={16} className="h-4 w-4 shrink-0" />{label}</span>
      <span className="num text-ink">{value} {detail}</span>
    </span>
    <input
      className="mt-1"
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={event => onChange(Number(event.currentTarget.value))}
    />
  </label>
}

export function KpiStrip({ bill, usage, unit, save, period = 'monthly' }: {
  bill: number
  usage: number
  unit: string
  save: number
  period?: 'daily' | 'weekly' | 'monthly'
}) {
  const suffix = period === 'daily' ? '/day' : period === 'weekly' ? '/wk' : '/mo'
  const periodLabel = period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly'
  const usageUnit = period === 'daily' ? `${unit}/day` : period === 'weekly' ? `${unit}/wk` : unit
  return <section className="kpi-strip" aria-label={`${periodLabel} estimate`}>
    <Stat label={`${periodLabel} bill`} value={peso(bill)} className="stat-monthly" />
    <Stat label="Usage" value={usage.toFixed(1)} detail={` ${usageUnit}`} />
    <Stat label="Possible savings" value={peso(save)} detail={` ${suffix}`} className="stat-savings" />
  </section>
}
