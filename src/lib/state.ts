import { useEffect, useState } from 'react'
import { TOILET_FLUSH_OPTIONS, WATER_USE } from '../data/habits'
import { electricityCost, electricityKwh, meterKwh } from './calculations'
import { customWaterBill, type Period, type Provider, waterBill } from './tariffs'

export type Appliance = {
  id: string
  name: string
  category: string
  qty: number
  watts: number
  hours: number
  days: number
  target: number
}

export const HOUSEHOLD_PROFILE_IDS = ['none', 'custom', 'solo-renter', 'couple-wfh', 'family-of-four'] as const
export type HouseholdProfileId = typeof HOUSEHOLD_PROFILE_IDS[number]
export const isHouseholdProfileId = (value: unknown): value is HouseholdProfileId =>
  typeof value === 'string' && (HOUSEHOLD_PROFILE_IDS as readonly string[]).includes(value)

export const getDefaultPeriod = (date = new Date()): Period =>
  date.getFullYear() > 2026 || (date.getFullYear() === 2027 && date.getMonth() >= 0) ? 'jan2027' : 'dec2026'

export const initial = {
  light: false,
  profileId: 'none' as HouseholdProfileId,
  rate: 15.5903,
  eMode: 'list' as 'list' | 'meter',
  eView: 'monthly' as 'daily' | 'weekly' | 'monthly',
  prevK: 0,
  currK: 0,
  items: [] as Appliance[],
  provider: 'manila' as Provider | 'custom',
  period: getDefaultPeriod(),
  flat: 40,
  sewered: false,
  wMode: 'meter' as 'meter' | 'habit',
  bathMethod: 'shower' as 'shower' | 'tabo',
  flushLitres: 6,
  prevW: 0,
  currW: 0,
  showers: 4,
  minutes: 8,
  laundry: 3,
  dishes: 20,
  flushes: 12,
}
export type State = typeof initial
export type Set = (p: Partial<State>) => void
const PROFILE_INPUT_KEYS: readonly (keyof State)[] = [
  'items', 'eMode', 'prevK', 'currK', 'wMode', 'prevW', 'currW',
  'showers', 'minutes', 'laundry', 'dishes', 'flushes', 'bathMethod', 'flushLitres',
]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const finiteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0

function validAppliance(value: unknown): value is Appliance {
  if (!isRecord(value)) return false
  return typeof value.id === 'string' && typeof value.name === 'string' &&
    typeof value.category === 'string' && finiteNumber(value.qty) &&
    finiteNumber(value.watts) && finiteNumber(value.hours) && value.hours <= 24 &&
    finiteNumber(value.days) && value.days <= 31 && finiteNumber(value.target) && value.target <= 24
}

export function restoreState(value: unknown): State {
  if (!isRecord(value)) return initial
  const restored: State = { ...initial }
  if (typeof value.light === 'boolean') restored.light = value.light
  if (isHouseholdProfileId(value.profileId)) restored.profileId = value.profileId
  if (finiteNumber(value.rate)) restored.rate = value.rate
  if (value.eMode === 'list' || value.eMode === 'meter') restored.eMode = value.eMode
  if (value.eView === 'daily' || value.eView === 'weekly' || value.eView === 'monthly') restored.eView = value.eView
  if (finiteNumber(value.prevK)) restored.prevK = value.prevK
  if (finiteNumber(value.currK)) restored.currK = value.currK
  if (Array.isArray(value.items)) restored.items = value.items.filter(validAppliance)
  if (value.provider === 'manila' || value.provider === 'maynilad' || value.provider === 'custom') restored.provider = value.provider
  if (value.period === 'dec2026' || value.period === 'jan2027') restored.period = value.period
  if (finiteNumber(value.flat)) restored.flat = value.flat
  if (typeof value.sewered === 'boolean') restored.sewered = value.sewered
  if (value.wMode === 'meter' || value.wMode === 'habit') restored.wMode = value.wMode
  if (value.bathMethod === 'shower' || value.bathMethod === 'tabo') restored.bathMethod = value.bathMethod
  const flushOption = TOILET_FLUSH_OPTIONS.find(option => option.value === value.flushLitres)
  if (flushOption) restored.flushLitres = flushOption.value
  for (const key of ['prevW', 'currW', 'showers', 'minutes', 'laundry', 'dishes', 'flushes'] as const) {
    if (finiteNumber(value[key])) restored[key] = value[key]
  }
  return restored
}

export function useStored(): [State, Set, string | null] {
  const [s, set] = useState<State>(() => {
    try {
      const saved = localStorage.getItem('meterly')
      return saved ? restoreState(JSON.parse(saved) as unknown) : initial
    } catch (error) {
      console.warn('Meterly could not restore saved settings; defaults were loaded.', error)
      return initial
    }
  })
  const [storageError, setStorageError] = useState<string | null>(null)
  useEffect(() => {
    try {
      localStorage.setItem('meterly', JSON.stringify(s))
      setStorageError(null)
    } catch (error) {
      console.error('Meterly could not save settings.', error)
      setStorageError('Your browser could not save this data. Changes may be lost when you close this page.')
    }
  }, [s])
  return [s, p => set(o => {
    const changedProfileInput = PROFILE_INPUT_KEYS.some(key => Object.prototype.hasOwnProperty.call(p, key))
    return {
      ...o,
      ...p,
      ...(changedProfileInput && p.profileId === undefined ? { profileId: 'custom' } : {}),
    }
  }), storageError]
}

export const peso = (n: number) => '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const kwh = (a: Appliance, h = a.hours) =>
  electricityKwh({ quantity: a.qty, watts: a.watts, hoursPerDay: h, daysPerMonth: a.days })

export function electricity(s: State) {
  const list = s.eMode === 'list'
  const usage = list
    ? s.items.reduce((total, appliance) => total + kwh(appliance), 0)
    : meterKwh(s.prevK, s.currK)
  const tips = list ? s.items.map(appliance => ({
    label: `${appliance.name}: ${appliance.target} h/day instead of ${appliance.hours}`,
    save: Math.max(0, kwh(appliance) - kwh(appliance, appliance.target)) * s.rate,
  })).filter(tip => tip.save > 0) : []
  return { usage, bill: electricityCost(usage, s.rate), tips, save: tips.reduce((total, tip) => total + tip.save, 0) }
}

export const habitM3 = (s: State) => {
  const bathingLitres = s.bathMethod === 'tabo'
    ? s.showers * WATER_USE.taboBathLitres
    : s.showers * s.minutes * WATER_USE.showerLitresPerMinute
  return ((bathingLitres +
    s.dishes * WATER_USE.dishwashingLitresPerTapMinute +
    s.flushes * s.flushLitres) * 30 +
    s.laundry * WATER_USE.laundryLitresPerLoad * WATER_USE.weeksPerMonth) / 1000
}

export function water(s: State) {
  const usage = s.wMode === 'meter' ? meterKwh(s.prevW, s.currW) : habitM3(s)
  const price = (m3: number) => s.provider === 'custom'
    ? customWaterBill(m3, s.flat)
    : waterBill(s.provider, s.period, m3, s.sewered)
  const parts = price(usage)
  const less = s.wMode === 'habit'
    ? habitM3({ ...s, minutes: Math.max(0, s.minutes - 2), laundry: Math.max(0, s.laundry - 1) })
    : usage * 0.9
  const save = Math.max(0, parts.total - price(less).total)
  return { usage, bill: parts.total, parts, save, tips: save > 0 ? [{
    label: s.wMode === 'habit' ? 'Showers 2 min shorter, 1 less laundry load a week' : 'Use 10% less water',
    save,
  }] : [] }
}
